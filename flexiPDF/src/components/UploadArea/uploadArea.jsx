import React, { useState, useRef } from 'react';
import './uploadArea.css';

const UploadArea = ({ 
  onFileUpload, 
  icon, 
  title = "Drop files here or click to upload", 
  subtitle = "Select files to upload", 
  multiple = false, 
  acceptedFileTypes = "application/pdf", 
  className = ""
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  
  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };
  
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) {
      setIsDragging(true);
    }
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };
  
  const handleClick = () => {
    fileInputRef.current.click();
  };
  
  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFiles(files);
    }
  };
  
  const handleFiles = (files) => {
    if (onFileUpload) {
      onFileUpload({ target: { files } });
    }
  };
  
  return (
    <div 
      className={`upload-area ${isDragging ? 'dragging' : ''} ${className}`}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onClick={handleClick}
    >
      <input
        ref={fileInputRef}
        type="file"
        className="file-input"
        onChange={handleFileInputChange}
        accept={acceptedFileTypes}
        multiple={multiple}
      />
      
      <div className="upload-content">
        <div className="upload-icon">
          {icon}
        </div>
        <p className="upload-title">{title}</p>
        <p className="upload-subtitle">{subtitle}</p>
      </div>
    </div>
  );
};

export default UploadArea;