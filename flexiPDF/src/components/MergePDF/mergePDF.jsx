import React, { useState } from 'react';
import { Upload, Merge, File, Trash2, ChevronUp, ChevronDown, Download } from 'lucide-react';
import { useTheme } from '../../context/themeContext';
import UploadArea from '../UploadArea/uploadArea';
import { PDFDocument } from 'pdf-lib';
import './mergePDF.css';

const MergePDF = ({ setMessage, processing, setProcessing, downloadBlob }) => {
  const [mergeFiles, setMergeFiles] = useState([]);
  const { colors } = useTheme();
  
  const handleMergeFileUpload = (event) => {
    const files = Array.from(event.target.files);
    const pdfFiles = files.filter(file => file.type === 'application/pdf');

    if (files.length !== pdfFiles.length) {
      setMessage({ text: 'Please select only PDF files', type: 'error' });
      return;
    }

    const newFiles = [...mergeFiles, ...pdfFiles];
    setMergeFiles(newFiles);
    setMessage({ text: `${pdfFiles.length} file(s) added successfully`, type: 'success' });
  };

  const removeMergeFile = (index) => {
    const newFiles = [...mergeFiles];
    newFiles.splice(index, 1);
    setMergeFiles(newFiles);
  };

  const handleMergePdfs = async () => {
    if (mergeFiles.length < 2) {
      setMessage({ text: 'Please add at least 2 PDF files to merge', type: 'error' });
      return;
    }

    setProcessing(true);
    setMessage({ text: 'Processing...', type: 'info' });

    try {
      // Create a new PDF document
      const mergedPdf = await PDFDocument.create();
      
      // Process each PDF file
      for (const file of mergeFiles) {
        // Convert file to ArrayBuffer
        const fileBuffer = await file.arrayBuffer();
        
        // Load the PDF document
        const pdf = await PDFDocument.load(fileBuffer);
        
        // Get all pages from the document
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        
        // Add each page to the new document
        pages.forEach(page => {
          mergedPdf.addPage(page);
        });
      }
      
      // Serialize the merged PDF to bytes
      const mergedPdfBytes = await mergedPdf.save();
      
      // Create a Blob from the bytes
      const blob = new Blob([mergedPdfBytes], { type: 'application/pdf' });
      
      // Download the merged PDF
      downloadBlob(blob, 'merged.pdf');
      setMessage({ text: 'PDFs merged successfully', type: 'success' });
    } catch (error) {
      console.error('Error merging PDFs:', error);
      setMessage({ text: `Error merging PDFs: ${error.message}`, type: 'error' });
    } finally {
      setProcessing(false);
    }
  };

  const handleDragStart = (e, index) => {
    e.dataTransfer.setData('index', String(index));
  };

  const handleDrop = (e, targetIndex) => {
    e.preventDefault();
    const sourceIndex = Number(e.dataTransfer.getData('index'));

    if (sourceIndex === targetIndex) return;

    const newFiles = [...mergeFiles];
    const [movedItem] = newFiles.splice(sourceIndex, 1);
    newFiles.splice(targetIndex, 0, movedItem);

    setMergeFiles(newFiles);

    const draggedOverItem = document.querySelector(`[data-index="${targetIndex}"]`);
    if (draggedOverItem) {
      draggedOverItem.classList.remove('drag-over');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const dragOver = (index) => {
    const draggedOverItem = document.querySelector(`[data-index="${index}"]`);
    if (draggedOverItem) {
      draggedOverItem.classList.add('drag-over');
    }
  };

  const dragLeave = (index) => {
    const draggedOverItem = document.querySelector(`[data-index="${index}"]`);
    if (draggedOverItem) {
      draggedOverItem.classList.remove('drag-over');
    }
  };

  return (
    <div className="feature-container">
      <div className="section">
        <div className="section-header">
          <div className="section-icon" style={{ backgroundColor: colors.secondary }}>
            <Merge color={colors.secondaryText} size={32} />
          </div>
          <h2 className="section-title" style={{ color: colors.text }}>Merge Your PDFs</h2>
          <p className="section-subtitle" style={{ color: colors.textSecondary }}>Combine multiple PDF files into a single document</p>
        </div>

        <UploadArea 
          onFileUpload={handleMergeFileUpload}
          icon={<Upload size={32} />}
          title="Drop PDFs here or click to upload"
          subtitle="Supports multiple PDF files"
          multiple={true}
        />
      </div>

      {mergeFiles.length > 0 && (
        <div className="section">
          <div className="files-header">
            <h3 className="files-title" style={{ color: colors.text }}>Selected Files ({mergeFiles.length})</h3>
            <span className="drag-hint" style={{ color: colors.textSecondary }}>
              <ChevronUp size={16} className="drag-hint-icon" />
              <ChevronDown size={16} className="drag-hint-icon" />
              Drag to reorder
            </span>
          </div>

          <div className="files-container" style={{ borderColor: colors.border }}>
            {mergeFiles.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="file-item"
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnter={() => dragOver(index)}
                onDragLeave={() => dragLeave(index)}
                data-index={index}
                style={{ backgroundColor: colors.cardBg }}
              >
                <div className="file-info">
                  <div className="file-icon" style={{ backgroundColor: colors.secondary }}>
                    <File color={colors.secondaryText} size={20} />
                  </div>
                  <div className="file-details">
                    <span className="file-name" style={{ color: colors.text }}>{file.name}</span>
                    <span className="file-size" style={{ color: colors.textSecondary }}>({(file.size / 1024).toFixed(2)} KB)</span>
                  </div>
                </div>
                <button
                  onClick={() => removeMergeFile(index)}
                  className="file-remove-button"
                  aria-label="Remove file"
                >
                  <Trash2 color={colors.error} size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handleMergePdfs}
        disabled={processing || mergeFiles.length < 2}
        className="action-button"
        style={{
          backgroundColor: (processing || mergeFiles.length < 2) ? '#D1D5DB' : colors.primary,
          color: (processing || mergeFiles.length < 2) ? '#6B7280' : 'white'
        }}
      >
        {processing ? 'Processing...' : 'Merge PDFs'}
        {!processing && <Download className="button-icon" size={20} />}
      </button>
    </div>
  );
};

export default MergePDF;