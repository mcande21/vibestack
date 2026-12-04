# 0010. A secret is typed into a hidden terminal prompt, not pasted into chat

Date: 2026-12-04
Status: accepted
Decided by: owner

## Context

A person building with an agent will naturally paste a key into the chat. That sends it to the model provider and leaves it in the transcript.

## Decision

`plumbwell secret set` asks for the value in a hidden terminal prompt and writes it where it belongs, without printing it. Pasting into chat is a fallback for an agent with no terminal the person can type into; the agent says plainly where the key then goes, and suggests rotating it afterwards.

In a cloud agent, where the person has no terminal of their own, the value goes into that agent's own secret or environment settings, with the exact steps for that agent (added the same day, when the owner decided set-up is designed for cloud agents first). The rule is the same: the key does not pass through chat.

## Alternatives

- **Terminal only.** Safest, but leaves some people with no way forward.
- **Chat first.** Easiest, and every key passes through a third party.

## What follows

- No command prints a secret, and no message or log contains one.
- The concierge's wording for the fallback is fixed, in one place.

## Revisit when

Agents gain a standard, private way to ask a person for a secret.
