import React from 'react';

const FileViewer = ({ file }) => {
   if(!file) {
    return (
        <div className="file-viewer empty">Select file is empty.</div>
       );
    }

    return (
     <div className="file-viewer">
     <h2>{file.name}</h2>
     <p>{file.content || "This file is empty"}</p>
    </div>
    );
}

export default FileViewer;
