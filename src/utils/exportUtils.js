import jsPDF from 'jspdf'
import 'jspdf-autotable'
import Papa from 'papaparse'

export const exportToPDF = (domains, options = {}) => {
  try {
    const doc = new jsPDF()
    
    // Add title
    doc.setFontSize(20)
    doc.setTextColor(40, 80, 150)
    doc.text('PH Phishing Domain Monitor Report', 14, 22)
    
    // Add metadata
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30)
    doc.text(`Total Domains: ${domains.length}`, 14, 35)
    
    // Calculate statistics
    const high = domains.filter(d => d.risk === 'high').length
    const medium = domains.filter(d => d.risk === 'medium').length
    const low = domains.filter(d => d.risk === 'low').length
    
    doc.text(`High Risk: ${high} | Medium Risk: ${medium} | Low Risk: ${low}`, 14, 40)
    
    // Add table
    const tableData = domains.map(d => [
      d.domain,
      d.risk.toUpperCase(),
      d.score || 'N/A',
      d.matchedBrand || '-',
      d.registeredDate ? new Date(d.registeredDate).toLocaleDateString() : 'N/A'
    ])
    
    doc.autoTable({
      startY: 45,
      head: [['Domain', 'Risk Level', 'Score', 'Matched Brand', 'Registered']],
      body: tableData,
      theme: 'grid',
      headStyles: {
        fillColor: [67, 97, 238],
        textColor: 255,
        fontStyle: 'bold'
      },
      styles: {
        fontSize: 8,
        cellPadding: 2
      },
      columnStyles: {
        0: { cellWidth: 60 },
        1: { cellWidth: 25, halign: 'center' },
        2: { cellWidth: 20, halign: 'center' },
        3: { cellWidth: 40 },
        4: { cellWidth: 30 }
      },
      didParseCell: function(data) {
        // Color code risk levels
        if (data.column.index === 1 && data.section === 'body') {
          const risk = tableData[data.row.index][1]
          if (risk === 'HIGH') {
            data.cell.styles.fillColor = [254, 226, 226]
            data.cell.styles.textColor = [185, 28, 28]
          } else if (risk === 'MEDIUM') {
            data.cell.styles.fillColor = [254, 252, 232]
            data.cell.styles.textColor = [202, 138, 4]
          } else {
            data.cell.styles.fillColor = [243, 250, 243]
            data.cell.styles.textColor = [22, 163, 74]
          }
        }
      }
    })
    
    // Add footer
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text(
        `Page ${i} of ${pageCount}`,
        doc.internal.pageSize.width / 2,
        doc.internal.pageSize.height - 10,
        { align: 'center' }
      )
    }
    
    // Save the PDF
    const filename = options.filename || `ph-phishing-report-${new Date().toISOString().split('T')[0]}.pdf`
    doc.save(filename)
    
    return { success: true, message: 'PDF exported successfully' }
  } catch (error) {
    console.error('PDF export error:', error)
    return { success: false, message: error.message }
  }
}

export const exportToCSV = (domains, options = {}) => {
  try {
    // Prepare data for CSV
    const csvData = domains.map(d => ({
      'Domain': d.domain,
      'Risk Level': d.risk.toUpperCase(),
      'Score': d.score || 'N/A',
      'Matched Brand': d.matchedBrand || '-',
      'Similarity': d.similarity ? `${d.similarity}%` : 'N/A',
      'Registered Date': d.registeredDate ? new Date(d.registeredDate).toLocaleDateString() : 'N/A',
      'Status': d.status || 'Active',
      'Reasons': Array.isArray(d.reasons) ? d.reasons.join('; ') : ''
    }))
    
    // Convert to CSV
    const csv = Papa.unparse(csvData)
    
    // Create blob and download
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    
    if (navigator.msSaveBlob) {
      // IE 10+
      navigator.msSaveBlob(blob, options.filename || 'export.csv')
    } else {
      link.href = URL.createObjectURL(blob)
      link.download = options.filename || `ph-phishing-report-${new Date().toISOString().split('T')[0]}.csv`
      link.click()
      URL.revokeObjectURL(link.href)
    }
    
    return { success: true, message: 'CSV exported successfully' }
  } catch (error) {
    console.error('CSV export error:', error)
    return { success: false, message: error.message }
  }
}

export const exportToJSON = (domains, options = {}) => {
  try {
    const jsonString = JSON.stringify(domains, null, 2)
    const blob = new Blob([jsonString], { type: 'application/json' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = options.filename || `ph-phishing-report-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(link.href)
    
    return { success: true, message: 'JSON exported successfully' }
  } catch (error) {
    console.error('JSON export error:', error)
    return { success: false, message: error.message }
  }
}

export default {
  exportToPDF,
  exportToCSV,
  exportToJSON
}
