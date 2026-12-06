@echo off
cd /d E:\jarvis-iphone
codex exec -C E:\jarvis-iphone --skip-git-repo-check -s workspace-write --color never -o codex-last-message.txt < prompt.txt > codex-run.log 2>&1
echo %ERRORLEVEL% > codex-done.txt
