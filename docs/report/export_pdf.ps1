$ErrorActionPreference = "Stop"
Get-Process -Name POWERPNT -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 500

$ppt = New-Object -ComObject PowerPoint.Application
$pres = $ppt.Presentations.Open("D:\Downloads\Slide_DevOps_FindWork.pptx", -1, 0, 0)
$pres.SaveAs("D:\Downloads\Slide_DevOps_FindWork_v2.pdf", 32)
$pres.Close()
$ppt.Quit()

Start-Sleep -Milliseconds 500
Copy-Item -Path "D:\Downloads\Slide_DevOps_FindWork_v2.pdf" -Destination "D:\Downloads\Slide_DevOps_FindWork.pdf" -Force -ErrorAction SilentlyContinue
Copy-Item -Path "D:\Downloads\Slide_DevOps_FindWork_v2.pdf" -Destination "D:\all_my_project\find-work\docs\report\Slide_DevOps_FindWork.pdf" -Force

Write-Host "PDF exported successfully!"
