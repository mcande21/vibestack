import { describe, expect, it } from "vitest";
import {
  decideGitInstalled,
  decideNodeVersion,
  decidePackageManager,
  decidePlumbwellProject,
  parseVersion,
} from "../../src/doctor/checks/machine.js";
import {
  decideEnvFilesIgnored,
  decideNoSecretUnderPublicName,
  ENV_FILE_PROBES,
  settingNames,
} from "../../src/doctor/checks/safety.js";
import { NOT_STARTED, ran } from "./stand-in.js";

const allIgnored = ran(`${ENV_FILE_PROBES.join("\n")}\n`);
const none = (name: string) => name === "";

describe("node_version", () => {
  it("reads the version Node prints", () => {
    expect(parseVersion("v22.20.0\n")).toEqual([22, 20, 0]);
    expect(parseVersion("24.1.3")).toEqual([24, 1, 3]);
    expect(parseVersion("node")).toBeUndefined();
  });

  it("is ok at the oldest version and above", () => {
    for (const version of ["v22.20.0", "v22.21.1", "v24.0.0", "v23.1.0"]) {
      expect(decideNodeVersion(ran(version))).toMatchObject({ status: "ok" });
    }
    expect(decideNodeVersion(ran("v24.1.0")).say).toBe("Node 24.1.0 is installed.");
  });

  it("asks the person for a newer Node when it is too old or missing", () => {
    const old = decideNodeVersion(ran("v20.11.1"));
    expect(old).toMatchObject({
      status: "todo_human",
      say: "Node 20.11.1 is installed, and this app needs 22.20.0 or later. Install a newer Node from the link.",
      next: { verify: "plumbwell doctor --only node_version" },
    });
    expect(decideNodeVersion(ran("v22.19.9"))).toMatchObject({ status: "todo_human" });
    expect(decideNodeVersion(NOT_STARTED)).toMatchObject({ status: "todo_human" });
  });

  it("says not known, and is not ok, when the answer is not a version", () => {
    const result = decideNodeVersion(ran("something else"));
    expect(result.status).toBe("warn");
    expect(result.say).toContain("not known");
  });
});

describe("git_installed", () => {
  it("is ok when Git answers and asks the person when it does not", () => {
    expect(decideGitInstalled(ran("git version 2.50.0"))).toEqual({
      status: "ok",
      say: "Git is installed.",
    });
    expect(decideGitInstalled(NOT_STARTED)).toMatchObject({
      status: "todo_human",
      next: {
        url: "https://git-scm.com/downloads",
        verify: "plumbwell doctor --only git_installed",
      },
    });
    expect(decideGitInstalled(ran("", 1)).status).toBe("todo_human");
  });
});

describe("plumbwell_project", () => {
  it("is ok inside an app", () => {
    expect(decidePlumbwellProject(true, '{"template_version":"0.1.0"}').status).toBe("ok");
    expect(decidePlumbwellProject(true, "{}").status).toBe("ok");
  });

  it("says what to run when this is not an app", () => {
    expect(decidePlumbwellProject(false, undefined)).toEqual({
      status: "todo_auto",
      say: 'This folder is not a Plumbwell app. Run "npx create-plumbwell --assess" to see how to make one here.',
      next: "npx create-plumbwell --assess",
    });
  });

  it("is not ok when the project file cannot be read", () => {
    expect(decidePlumbwellProject(true, "{ broken").status).toBe("warn");
    expect(decidePlumbwellProject(true, undefined).status).toBe("warn");
  });
});

describe("package_manager", () => {
  it("is ok when the manager of the one lock file is installed", () => {
    expect(decidePackageManager(["package.json", "package-lock.json"], (m) => m === "npm")).toEqual(
      {
        status: "ok",
        say: "This app uses npm, and it is installed.",
      },
    );
  });

  it("gives the command that installs a missing manager", () => {
    expect(decidePackageManager(["pnpm-lock.yaml"], none)).toEqual({
      status: "todo_auto",
      say: "This app uses pnpm, and it is not installed here.",
      next: "npm install --global pnpm",
    });
    expect(decidePackageManager(["package-lock.json"], none).status).toBe("todo_human");
  });

  it("says not known with no lock file, and warns about two", () => {
    const missing = decidePackageManager(["package.json"], none);
    expect(missing).toMatchObject({ status: "warn", next: "npm install" });
    expect(missing.say).toContain("not known");
    const two = decidePackageManager(["yarn.lock", "package-lock.json"], () => true);
    expect(two.status).toBe("warn");
    expect(two.say).toContain("yarn and npm");
    expect(decidePackageManager(["bun.lock", "bun.lockb"], () => true).status).toBe("ok");
  });
});

describe("env_files_ignored", () => {
  it("is ok when Git ignores every probe and keeps only the example", () => {
    expect(decideEnvFilesIgnored(allIgnored, ran(".env.example\n"))).toEqual({
      status: "ok",
      say: "Git ignores the settings files.",
    });
  });

  it("names the rule to add when a settings file would be kept", () => {
    const noRule = decideEnvFilesIgnored(ran("", 1), ran(""));
    expect(noRule.status).toBe("todo_auto");
    expect(noRule.say).toBe(
      "Git would keep a file named .env, and a settings file can hold secrets.",
    );
    expect(decideEnvFilesIgnored(ran(".env\n.env.local\n"), ran("")).say).toContain(
      ".env.production",
    );
  });

  it("gives the command that takes a kept settings file out of Git", () => {
    const result = decideEnvFilesIgnored(
      allIgnored,
      ran(".env.local\napps/web/.env\napps/web/.env.example\n"),
    );
    expect(result).toMatchObject({
      status: "todo_auto",
      next: "git rm --cached .env.local apps/web/.env",
    });
  });

  it("says not known, and is not ok, when Git cannot answer", () => {
    for (const result of [
      decideEnvFilesIgnored(ran("", 128), ran("", 128)),
      decideEnvFilesIgnored(NOT_STARTED, NOT_STARTED),
      decideEnvFilesIgnored(allIgnored, ran("", 128)),
    ]) {
      expect(result.status).toBe("warn");
      expect(result.say).toContain("not known");
    }
  });
});

describe("no_secret_under_public_name", () => {
  // Names only: built from parts so that nothing here looks like a setting with a value.
  const exposed = ["NEXT", "PUBLIC", "SUPABASE", "SECRET", "KEY"].join("_");

  it("reads the names a settings file sets and never its values", () => {
    const text = [
      "# a comment",
      "A_URL=https://example.com",
      "export B_TOKEN = x",
      "",
      " C=1",
      "not a line",
    ].join("\n");
    expect(settingNames(text)).toEqual(["A_URL", "B_TOKEN", "C"]);
  });

  it("is ok for public names that are not secrets, the publishable key, and server names", () => {
    const result = decideNoSecretUnderPublicName({
      ".env.local": [
        "NEXT_PUBLIC_SUPABASE_URL",
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
        "SUPABASE_SECRET_KEY",
      ],
    });
    expect(result).toEqual({
      status: "ok",
      say: "No secret is under a name the browser can read.",
    });
  });

  it("names the setting and where it is, for every secret ending", () => {
    for (const ending of ["KEY", "SECRET", "TOKEN", "PASSWORD"]) {
      const name = `NEXT_PUBLIC_THING_${ending}`;
      const result = decideNoSecretUnderPublicName({ ".env.local": ["OTHER", name] });
      expect(result.status).toBe("todo_auto");
      expect(result.say).toContain(`The setting ${name} in .env.local is named as a secret`);
    }
  });

  it("counts the others and says only the first", () => {
    const result = decideNoSecretUnderPublicName({
      ".env": [exposed],
      "this session's settings": [exposed, "NEXT_PUBLIC_API_TOKEN"],
    });
    expect(result.say).toContain(`${exposed} (and 1 more) in .env`);
  });
});
