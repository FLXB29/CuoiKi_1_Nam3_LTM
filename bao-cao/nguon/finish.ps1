# Mở file bằng Word, cập nhật mục lục và các danh mục, lưu lại và xuất PDF để kiểm tra.
param([string]$In, [string]$Out, [string]$Pdf)
Copy-Item -LiteralPath $In -Destination $Out -Force
$word = New-Object -ComObject Word.Application
$word.Visible = $false
$word.DisplayAlerts = 0
try {
  $doc = $word.Documents.Open($Out, $false, $false, $false)
  foreach ($toc in $doc.TablesOfContents) { $toc.Update() }
  $doc.Fields.Update() | Out-Null
  foreach ($toc in $doc.TablesOfContents) { $toc.UpdatePageNumbers() }
  "TOC count: $($doc.TablesOfContents.Count); pages: $($doc.ComputeStatistics(2)); words: $($doc.ComputeStatistics(0))"
  $doc.Save()
  $doc.ExportAsFixedFormat($Pdf, 17)
  $doc.Close($false)
} finally {
  $word.Quit()
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($word) | Out-Null
}
