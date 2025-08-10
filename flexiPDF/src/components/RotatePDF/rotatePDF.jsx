import React, { useState } from 'react';
import { Upload, RotateCcw, RotateCw, File, Trash2, Settings, Download, RefreshCw, ArrowUp } from 'lucide-react';
import { useTheme } from '../../context/themeContext';
import UploadArea from '../UploadArea/uploadArea';
import { PDFDocument, degrees } from 'pdf-lib';
import './rotatePDF.css';

const RotatePDF = ({ setMessage, processing, setProcessing }) => {
  const [pdfFile, setPdfFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [rotateOptions, setRotateOptions] = useState({
    rotateAll: true,
    rotationDegree: 90,
    customPages: '',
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
    setRotateOptions({
      rotateAll: true,
      rotationDegree: 90,
      customPages: '',
    });
  };

  const handleRotateOptionChange = (e) => {
    setRotateOptions({
      ...rotateOptions,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  const cycleRotationAngle = () => {
    const currentAngle = rotateOptions.rotationDegree;
    let newAngle;

    if (currentAngle === 90) newAngle = 180;
    else if (currentAngle === 180) newAngle = 270;
    else if (currentAngle === 270) newAngle = 0;
    else newAngle = 90;

    setRotateOptions({
      ...rotateOptions,
      rotationDegree: newAngle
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

  const handleRotatePdf = async () => {
    if (!pdfFile) {
      setMessage({ text: 'Please upload a PDF file to rotate', type: 'error' });
      return;
    }

    setProcessing(true);
    setMessage({ text: 'Processing...', type: 'info' });

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const rotationAmount = parseInt(rotateOptions.rotationDegree, 10);

      // Function to convert our UI rotation to PDF rotation
      const convertToPdfRotation = (uiRotation) => {
        switch (uiRotation) {
          case 0: return 180;
          case 90: return 270;
          case 180: return 0;
          case 270: return 90;
          default: return 0;
        }
      };

      const pdfRotation = convertToPdfRotation(rotationAmount);

      if (rotateOptions.rotateAll) {
        // Rotate all pages
        const pages = pdfDoc.getPages();
        pages.forEach(page => {
          page.setRotation(degrees(pdfRotation));
        });
      } else {
        // Rotate specific pages
        const customPages = rotateOptions.customPages.trim();
        if (!customPages) {
          throw new Error('Please enter valid page numbers');
        }

        // Parse the page numbers/ranges
        const pageIndices = parsePageRanges(customPages, pageCount);

        if (pageIndices.length === 0) {
          throw new Error('No valid pages specified');
        }

        // Get all pages in the PDF
        const pages = pdfDoc.getPages();

        // Rotate only the specified pages
        pageIndices.forEach(pageIndex => {
          pages[pageIndex].setRotation(degrees(pdfRotation));
        });
      }

      // Save the modified PDF
      const modifiedPdfBytes = await pdfDoc.save();

      // Generate a filename
      const rotationStr = rotateOptions.rotationDegree;
      const pageRangeStr = rotateOptions.rotateAll ? 'all' : rotateOptions.customPages.replace(/\s+/g, '').replace(/,/g, '_');
      const filename = `rotated_${rotationStr}deg_${pageRangeStr}.pdf`;

      downloadBlob(new Blob([modifiedPdfBytes], { type: 'application/pdf' }), filename);

      setMessage({ text: 'PDF rotated successfully', type: 'success' });
    } catch (error) {
      setMessage({ text: error.message || 'Error rotating PDF', type: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="feature-container">
      <div className="section">
        <div className="section-header">
          <div className="section-icon" style={{ backgroundColor: colors.secondary }}>
            <RotateCw color={colors.secondaryText} size={32} />
          </div>
          <h2 className="section-title" style={{ color: colors.text }}>Rotate Your PDF</h2>
          <p className="section-subtitle" style={{ color: colors.textSecondary }}>Rotate entire PDF or specific pages to the desired orientation</p>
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
              Rotation Options
            </h3>
          </div>

          <div className="rotate-options" style={{ borderColor: colors.border }}>
            <div className="rotate-option">
              <label className="rotate-option-label" style={{ color: colors.text }}>
                <input
                  type="checkbox"
                  name="rotateAll"
                  checked={rotateOptions.rotateAll}
                  onChange={handleRotateOptionChange}
                  className="rotate-checkbox"
                />
                Rotate all pages
              </label>
              <p className="rotate-option-description" style={{ color: colors.textSecondary }}>
                Apply rotation to every page in the document
              </p>
            </div>

            <div className="rotate-option">
              <label className="rotate-option-label" style={{ color: colors.text }}>
                <input
                  type="checkbox"
                  name="rotateAll"
                  checked={!rotateOptions.rotateAll}
                  onChange={(e) => setRotateOptions({ ...rotateOptions, rotateAll: !e.target.checked })}
                  className="rotate-checkbox"
                />
                Rotate specific pages
              </label>
              <p className="rotate-option-description" style={{ color: colors.textSecondary }}>
                Choose specific pages to rotate (e.g., 1,3,5-7)
              </p>

              {!rotateOptions.rotateAll && (
                <input
                  type="text"
                  name="customPages"
                  value={rotateOptions.customPages}
                  onChange={handleRotateOptionChange}
                  placeholder="E.g.: 1-3, 5, 7-9"
                  className="custom-pages-input"
                  style={{
                    borderColor: colors.border,
                    backgroundColor: colors.inputBg,
                    color: colors.text
                  }}
                />
              )}
            </div>

            <div className="rotate-option rotation-degree">
              <label className="rotate-option-label" style={{ color: colors.text }}>
                Rotation angle
              </label>

              <div className="rotation-angle-selector">
                <div className="rotation-preview-container">
                  <div
                    className="rotation-preview"
                    style={{
                      borderColor: colors.border,
                      backgroundColor: colors.cardBg
                    }}
                  >
                    <div
                      className="rotation-preview-icon"
                      style={{ transform: `rotate(${rotateOptions.rotationDegree}deg)` }}
                    >
                      <div
                        className="rotation-page"
                        style={{ backgroundColor: colors.border }}
                      >
                        <div
                          className="rotation-page-content"
                          style={{ backgroundColor: colors.cardBg }}
                        >
                          {/* The arrow indicator instead of lines */}
                          <div className="rotation-arrow-container">
                            <ArrowUp 
                              size={32} 
                              color={colors.text} 
                              className="rotation-arrow" 
                            />
                            <div 
                              className="rotation-text"
                              style={{ color: colors.text }}
                            >
                              TOP
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div
                    className="rotation-degree-display"
                    style={{ color: colors.text }}
                  >
                    {rotateOptions.rotationDegree}°
                  </div>
                </div>

                <div className="rotation-controls">
                  <button
                    className={`rotation-button ${rotateOptions.rotationDegree === 0 ? 'active' : ''}`}
                    onClick={() => setRotateOptions({ ...rotateOptions, rotationDegree: 0 })}
                    style={{
                      backgroundColor: rotateOptions.rotationDegree === 0 ? colors.primary : colors.cardBg,
                      color: rotateOptions.rotationDegree === 0 ? colors.primaryText : colors.text,
                      borderColor: colors.border
                    }}
                  >
                    0°
                  </button>
                  <button
                    className={`rotation-button ${rotateOptions.rotationDegree === 90 ? 'active' : ''}`}
                    onClick={() => setRotateOptions({ ...rotateOptions, rotationDegree: 90 })}
                    style={{
                      backgroundColor: rotateOptions.rotationDegree === 90 ? colors.primary : colors.cardBg,
                      color: rotateOptions.rotationDegree === 90 ? colors.primaryText : colors.text,
                      borderColor: colors.border
                    }}
                  >
                    90°
                  </button>
                  <button
                    className={`rotation-button ${rotateOptions.rotationDegree === 180 ? 'active' : ''}`}
                    onClick={() => setRotateOptions({ ...rotateOptions, rotationDegree: 180 })}
                    style={{
                      backgroundColor: rotateOptions.rotationDegree === 180 ? colors.primary : colors.cardBg,
                      color: rotateOptions.rotationDegree === 180 ? colors.primaryText : colors.text,
                      borderColor: colors.border
                    }}
                  >
                    180°
                  </button>
                  <button
                    className={`rotation-button ${rotateOptions.rotationDegree === 270 ? 'active' : ''}`}
                    onClick={() => setRotateOptions({ ...rotateOptions, rotationDegree: 270 })}
                    style={{
                      backgroundColor: rotateOptions.rotationDegree === 270 ? colors.primary : colors.cardBg,
                      color: rotateOptions.rotationDegree === 270 ? colors.primaryText : colors.text,
                      borderColor: colors.border
                    }}
                  >
                    270°
                  </button>
                </div>

                <button
                  className="rotation-cycle-button"
                  onClick={cycleRotationAngle}
                  style={{
                    backgroundColor: colors.primary,
                    color: colors.primaryText
                  }}
                  aria-label="Cycle rotation angle"
                >
                  <span>Cycle Angle</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <button
        onClick={handleRotatePdf}
        disabled={processing || !pdfFile}
        className="action-button"
        style={{
          backgroundColor: (processing || !pdfFile) ? '#D1D5DB' : colors.primary,
          color: (processing || !pdfFile) ? '#6B7280' : 'white'
        }}
      >
        {processing ? 'Processing...' : 'Rotate PDF'}
        {!processing && <Download className="button-icon" size={20} />}
      </button>
    </div>
  );
};

export default RotatePDF;