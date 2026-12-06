@echo off
cd /d E:\jarvis-iphone
codex exec -C E:\jarvis-iphone --skip-git-repo-check -s danger-full-access --color never -o codex-last-message3.txt < prompt2.txt > codex-run3.log 2>&1
echo %ERRORLEVEL% > codex-done3.txt
