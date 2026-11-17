# RoomSync + Google Antigravity — Setup Guide (Windows)

## 1. Install Antigravity
1. Open the official download page: https://antigravity.google/download
2. Download the Windows x64 installer for most Intel/AMD Windows laptops. Choose ARM64 only if your Windows device has an ARM processor.
3. Run the downloaded `.exe` and complete the installer.
4. Launch Antigravity and sign in with your Google account.
5. At first launch, choose **Software Engineering** as your work type.

Official guide: https://antigravity.google/docs/getting-started

## 2. Create the RoomSync workspace
1. Create a folder such as `D:\projects\roomsync` (or `C:\Users\<you>\projects\roomsync`).
2. Extract this ZIP into that folder. The folder should contain:
   - `ROOMSYNC_MASTER_BRIEF.md`
   - `AGENTS.md`
   - `START_HERE.md`
   - `FIRST_PROMPT.txt`
   - `.agents/` (reserved for project-specific rules/skills later)
3. In Antigravity choose **Open Folder** and select the `roomsync` folder itself, not its parent.
4. Trust the folder only if it is the folder you just created and contains these files.

## 3. Set safe agent permissions
Open Antigravity Settings and find Agent/Global Permissions. Prefer **Request Review** while learning. If the current Windows version offers only the older controls, choose **Require Review** for terminal commands and keep non-workspace file access disabled. Do not choose Turbo / Always Proceed. Approve commands only after reading what they do.

Official guide: https://antigravity.google/docs/agent-settings

## 4. Start with planning only
Open the Agent panel and paste the complete contents of `FIRST_PROMPT.txt`. The prompt tells Antigravity to read the master brief and create a plan only. It must not scaffold or install anything until you approve.

## 5. Review the plan before coding
Check that it covers:
- All required screens and role switching.
- Database schema and ERD.
- API endpoints and authorization.
- Matching state machine and 7-day expiry.
- Privacy, private media storage and address/phone visibility.
- Trust Cards, demo ID provider, human moderation and appeals.
- Tests, milestones, local setup and deployment approach.

Ask Antigravity to revise anything missing. When satisfied, explicitly approve only the first milestone.

## 6. Working safely with the agent
- Keep this project in its own folder.
- Never paste passwords, API keys, OTPs or real ID data into prompts.
- Never approve destructive commands (delete folders, reset databases, force-push, remove migrations) without understanding them.
- Ask the agent to explain any command you do not understand.
- Commit working milestones to Git; do not rely on chat history as your only project record.
- Ask for test results, not just “done”.

## Project rule file
`AGENTS.md` is a persistent workspace instruction file discovered by Antigravity. Keep it at the project root. Documentation: https://antigravity.google/docs/rules/
