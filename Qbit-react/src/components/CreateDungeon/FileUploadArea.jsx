import React from 'react';

function FileUploadArea({ uploadImg, selectedFile, onFileChange }) {
  return (
    <div className="upload-section">
      <label htmlFor="file-upload" className="upload-wrapper">
        <img src={uploadImg} className="upload-icon" alt="upload" />
        <div className="file-info-on-img">
          {selectedFile ? (
            <p className="file-status selected">{selectedFile.name}</p>
          ) : (
            <p className="file-status">點擊上傳教材</p>
          )}
        </div>
      </label>
      <input
        id="file-upload"
        type="file"
        accept=".pdf"
        style={{ display: 'none' }}
        onChange={(e) => onFileChange(e.target.files[0])}
      />
    </div>
  );
}

export default FileUploadArea;