import React, { useState } from "react";
import FolderTree from "./components/FolderTree";
import FileViewer from "./components/FileViewer";
import fileSystemData from "./data/fileSystem.json";
import "./App.css";

function App() {
  const [fileSystem, setFileSystem] = useState(fileSystemData);
  const [selectedFile, setSelectedFile] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  // 🔍 Recursive search function
  const filterTree = (nodes, query) => {
    if (!query) return nodes;
    return nodes
      .map((node) => {
        if (node.type === "folder") {
          const filteredChildren = filterTree(node.children || [], query);
          if (
            node.name.toLowerCase().includes(query.toLowerCase()) ||
            filteredChildren.length > 0
          ) {
            return { ...node, children: filteredChildren };
          }
        } else if (node.name.toLowerCase().includes(query.toLowerCase())) {
          return node;
        }
        return null;
      })
      .filter(Boolean);
  };

  const displayedData = filterTree(fileSystem, searchQuery);

  return (
    <div className="app">
      <header className="header">📁 React File Explorer</header>

      <div className="search-bar">
        <input
          type="text"
          placeholder="Search files or folders..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="explorer">
        <div className="sidebar">
          <FolderTree
            data={displayedData}
            setData={setFileSystem}
            onFileSelect={setSelectedFile}
          />
        </div>
        <div className="content">
          <FileViewer file={selectedFile} />
        </div>
      </div>
    </div>
  );
}

export default App;