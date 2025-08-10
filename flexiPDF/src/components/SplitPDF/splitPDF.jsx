import React, { useState } from 'react';
import { Upload, Scissors, File, Trash2, Settings, Download } from 'lucide-react';
import { useTheme } from '../../context/themeContext';
import UploadArea from '../UploadArea/uploadArea';
import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import './splitPDF.css';

const SplitPDF = ({ setMessage, processing, setProcessing }) => {
  const [pdfFile, setPdfFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [splitOptions, setSplitOptions] = useState({
    splitAll: true,
    customRanges: '',
  });
  const { colors } = useTheme();

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files);

    if (files.length !== 1) {
      setMessage({ text: 'Please select only one PDF file', type: 'error' });
      return;
    }

    const file = files[0];
    if (file.type !== 'application/pdf') {
      setMessage({ text: 'Please select a PDF file', type: 'error' });
      return;
    }

    setPdfFile(file);
    setMessage({ text: 'Loading PDF...', type: 'info' });

    try {
      // Get actual page count using pdf-lib
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPageCount();
      
      setPageCount(pages);
      setMessage({ text: `PDF with ${pages} pages loaded successfully`, type: 'success' });
    } catch (error) {
      setPdfFile(null);
      setMessage({ text: 'Error loading PDF: ' + error.message, type: 'error' });
    }
  };

  const removeFile = () => {
    setPdfFile(null);
    setPageCount(0);
    setSplitOptions({
      splitAll: true,
      customRanges: '',
    });
  };

  const handleSplitOptionChange = (e) => {
    setSplitOptions({
      ...splitOptions,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  // Helper function to parse page ranges
  const parsePageRanges = (rangesStr, totalPages) => {
    const pageIndices = new Set();
    
    // Split by comma
    const ranges = rangesStr.split(',').map(range => range.trim());
    
    for (const range of ranges) {
      if (range.includes('-')) {
        // Handle ranges like "1-5"
        const [start, end] = range.split('-').map(num => parseInt(num.trim(), 10));
        
        if (isNaN(start) || isNaN(end)) {
          throw new Error(`Invalid range format: ${range}`);
        }
        
        if (start < 1 || end > totalPages || start > end) {
          throw new Error(`Range ${range} is out of bounds (document has ${totalPages} pages)`);
        }
        
        for (let i = start; i <= end; i++) {
          pageIndices.add(i - 1); // Convert to 0-based index
        }
      } else {
        // Handle single pages like "3"
        const pageNum = parseInt(range, 10);
        
        if (isNaN(pageNum)) {
          throw new Error(`Invalid page number: ${range}`);
        }
        
        if (pageNum < 1 || pageNum > totalPages) {
          throw new Error(`Page ${pageNum} is out of bounds (document has ${totalPages} pages)`);
        }
        
        pageIndices.add(pageNum - 1); // Convert to 0-based index
      }
    }
    
    return Array.from(pageIndices).sort((a, b) => a - b);
  };

  // Download helper function
  const downloadBlob = (blob, fileName) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSplitPdf = async () => {
    if (!pdfFile) {
      setMessage({ text: 'Please upload a PDF file to split', type: 'error' });
      return;
    }

    setProcessing(true);
    setMessage({ text: 'Processing...', type: 'info' });

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const sourcePdfDoc = await PDFDocument.load(arrayBuffer);
      
      if (splitOptions.splitAll) {
        // Split all pages into individual PDFs
        if (pageCount === 1) {
          // If only one page, just return the original
          const pdfBytes = await sourcePdfDoc.save();
          downloadBlob(new Blob([pdfBytes], { type: 'application/pdf' }), 'page_1.pdf');
        } else if (pageCount <= 15) {
          // For a reasonable number of pages, create individual files
          const promises = [];
          
          for (let i = 0; i < pageCount; i++) {
            promises.push((async () => {
              const newPdfDoc = await PDFDocument.create();
              const [copiedPage] = await newPdfDoc.copyPages(sourcePdfDoc, [i]);
              newPdfDoc.addPage(copiedPage);
              const pdfBytes = await newPdfDoc.save();
              return {
                filename: `page_${i + 1}.pdf`,
                data: new Blob([pdfBytes], { type: 'application/pdf' })
              };
            })());
          }
          
          const results = await Promise.all(promises);
          
          // If there are multiple pages, create a zip file
          const zip = new JSZip();
          
          results.forEach(result => {
            zip.file(result.filename, result.data);
          });
          
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          downloadBlob(zipBlob, 'split_pages.zip');
        } else {
          // For many pages, create a zip file containing all PDFs
          const zip = new JSZip();
          
          for (let i = 0; i < pageCount; i++) {
            const newPdfDoc = await PDFDocument.create();
            const [copiedPage] = await newPdfDoc.copyPages(sourcePdfDoc, [i]);
            newPdfDoc.addPage(copiedPage);
            const pdfBytes = await newPdfDoc.save();
            
            zip.file(`page_${i + 1}.pdf`, pdfBytes);
            
            // Update progress message every 5 pages
            if (i % 5 === 0) {
              setMessage({ text: `Processing page ${i + 1}/${pageCount}...`, type: 'info' });
            }
          }
          
          const zipBlob = await zip.generateAsync({ type: 'blob' });
          downloadBlob(zipBlob, 'split_pages.zip');
        }
      } else {
        // Custom range split
        const ranges = splitOptions.customRanges.trim();
        if (!ranges) {
          throw new Error('Please enter valid page ranges');
        }
        
        // Parse the range string to get page indices
        const pageIndices = parsePageRanges(ranges, pageCount);
        
        if (pageIndices.length === 0) {
          throw new Error('No valid pages specified');
        }
        
        // Create a new PDF with the selected pages
        const newPdfDoc = await PDFDocument.create();
        const copiedPages = await newPdfDoc.copyPages(sourcePdfDoc, pageIndices);
        
        copiedPages.forEach(page => {
          newPdfDoc.addPage(page);
        });
        
        const pdfBytes = await newPdfDoc.save();
        
        // Generate a filename based on the range
        const rangeStr = ranges.replace(/\s+/g, '').replace(/,/g, '_');
        const filename = `split_pages_${rangeStr}.pdf`;
        
        downloadBlob(new Blob([pdfBytes], { type: 'application/pdf' }), filename);
      }

      setMessage({ text: 'PDF split successfully', type: 'success' });
    } catch (error) {
      setMessage({ text: error.message || 'Error splitting PDF', type: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="feature-container">
      <div className="section">
        <div className="section-header">
          <div className="section-icon" style={{ backgroundColor: colors.secondary }}>
            <Scissors color={colors.secondaryText} size={32} />
          </div>
          <h2 className="section-title" style={{ color: colors.text }}>Split Your PDF</h2>
          <p className="section-subtitle" style={{ color: colors.textSecondary }}>Extract pages or create multiple PDFs from a single document</p>
        </div>

        {!pdfFile ? (
          <UploadArea
            onFileUpload={handleFileUpload}
            icon={<Upload size={32} />}
            title="Drop a PDF here or click to upload"
            subtitle="Please select a single PDF file"
            multiple={false}
          />
        ) : (
          <div className="section">
            <div className="files-header">
              <h3 className="files-title" style={{ color: colors.text }}>Selected File</h3>
            </div>

            <div className="files-container" style={{ borderColor: colors.border }}>
              <div
                className="file-item"
                style={{ backgroundColor: colors.cardBg }}
              >
                <div className="file-info">
                  <div className="file-icon" style={{ backgroundColor: colors.secondary }}>
                    <File color={colors.secondaryText} size={20} />
                  </div>
                  <div className="file-details">
                    <span className="file-name" style={{ color: colors.text }}>{pdfFile.name}</span>
                    <span className="file-size" style={{ color: colors.textSecondary }}>
                      ({(pdfFile.size / 1024).toFixed(2)} KB) - {pageCount} pages
                    </span>
                  </div>
                </div>
                <button
                  onClick={removeFile}
                  className="file-remove-button"
                  aria-label="Remove file"
                >
                  <Trash2 color={colors.error} size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {pdfFile && (
        <div className="section">
          <div className="files-header">
            <h3 className="files-title" style={{ color: colors.text }}>
              <Settings size={18} className="settings-icon" />
              Split Options
            </h3>
          </div>

          <div className="split-options" style={{ borderColor: colors.border }}>
            <div className="split-option">
              <label className="split-option-label" style={{ color: colors.text }}>
                <input
                  type="checkbox"
                  name="splitAll"
                  checked={splitOptions.splitAll}
                  onChange={handleSplitOptionChange}
                  className="split-checkbox"
                />
                Split into individual pages
              </label>
              <p className="split-option-description" style={{ color: colors.textSecondary }}>
                Create a separate PDF for each page
              </p>
            </div>

            <div className="split-option">
              <label className="split-option-label" style={{ color: colors.text }}>
                <input
                  type="checkbox"
                  name="splitAll"
                  checked={!splitOptions.splitAll}
                  onChange={(e) => setSplitOptions({ ...splitOptions, splitAll: !e.target.checked })}
                  className="split-checkbox"
                />
                Custom page ranges
              </label>
              <p className="split-option-description" style={{ color: colors.textSecondary }}>
                Extract specific pages or ranges (e.g., 1,3,5-7)
              </p>

              {!splitOptions.splitAll && (
                <input
                  type="text"
                  name="customRanges"
                  value={splitOptions.customRanges}
                  onChange={handleSplitOptionChange}
                  placeholder="E.g.: 1-3, 5, 7-9"
                  className="custom-ranges-input"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                    color: colors.text
                  }}
                />
              )}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={handleSplitPdf}
        disabled={processing || !pdfFile}
        className="action-button"
        style={{
          backgroundColor: (processing || !pdfFile) ? '#D1D5DB' : colors.primary,
          color: (processing || !pdfFile) ? '#6B7280' : 'white'
        }}
      >
        {processing ? 'Processing...' : 'Split PDF'}
        {!processing && <Download className="button-icon" size={20} />}
      </button>
    </div>
  );
};

export default SplitPDF;