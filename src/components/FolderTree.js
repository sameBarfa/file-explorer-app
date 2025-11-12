import React, { useState } from "react";
import {
  FaFolder,
  FaFolderOpen,
  FaFile,
  FaPlus,
  FaTrash,
  FaEdit,
} from "react-icons/fa";

const FolderTree = ({ data, setData, onFileSelect }) => {
  const [expanded, setExpanded] = useState({});
  const [draggingItem, setDraggingItem] = useState(null);

  const toggleExpand = (path) => {
    setExpanded((prev) => ({ ...prev, [path]: !prev[path] }));
  };

  const handleFileClick = (file) => {
    onFileSelect(file);
  };

  const updateStructure = (nodes, path, callback) =>
    nodes.map((node) => {
      if (path === node.name) return callback(node);
      if (node.children) node.children = updateStructure(node.children, path, callback);
      return node;
    });

  const handleCreate = (parentName, type) => {
    const name = prompt(`Enter ${type} name:`);
    if (!name) return;

    const newData = updateStructure(data, parentName, (node) => {
      if (!node.children) node.children = [];
      node.children.push({
        type,
        name,
        ...(type === "file" ? { content: "New file content" } : { children: [] }),
      });
      return node;
    });

    setData(newData);
  };

  const handleRename = (node) => {
    const newName = prompt("Enter new name:", node.name);
    if (!newName || newName.trim() === "") return;
    const renameRecursively = (nodes) =>
      nodes.map((n) => {
        if (n === node) return { ...n, name: newName };
        if (n.children) n.children = renameRecursively(n.children);
        return n;
      });
    setData(renameRecursively(data));
  };

  const handleDelete = (targetNode) => {
    if (!window.confirm(`Delete "${targetNode.name}"?`)) return;
    const deleteRecursively = (nodes) =>
      nodes.filter((n) => {
        if (n === targetNode) return false;
        if (n.children) n.children = deleteRecursively(n.children);
        return true;
      });
    setData(deleteRecursively(data));
  };

  // 🖱️ Drag Events
  const handleDragStart = (e, node) => {
    e.stopPropagation();
    setDraggingItem(node);
  };

  const handleDrop = (e, targetNode) => {
    e.preventDefault();
    e.stopPropagation();

    if (!draggingItem || draggingItem === targetNode) return;

    // Remove dragged item from old location
    const removeNode = (nodes, target) =>
      nodes.filter((n) => {
        if (n === target) return false;
        if (n.children) n.children = removeNode(n.children, target);
        return true;
      });

    let newData = removeNode(data, draggingItem);

    // Add to new location if target is folder
    newData = updateStructure(newData, targetNode.name, (node) => {
      if (!node.children) node.children = [];
      node.children.push(draggingItem);
      return node;
    });

    setData(newData);
    setDraggingItem(null);
  };

  const allowDrop = (e) => e.preventDefault();

  const renderTree = (nodes, path = "") =>
    nodes.map((node) => {
      const currentPath = `${path}/${node.name}`;
      return (
        <div
          key={currentPath}
          className="tree-node"
          draggable
          onDragStart={(e) => handleDragStart(e, node)}
          onDragOver={allowDrop}
          onDrop={(e) => handleDrop(e, node)}
        >
          <div className="node-header">
            {node.type === "folder" ? (
              <>
                <span
                  onClick={() => toggleExpand(currentPath)}
                  className="node-name"
                >
                  {expanded[currentPath] ? <FaFolderOpen /> : <FaFolder />}{" "}
                  {node.name}
                </span>
                <div className="actions">
                  <button
                    title="New Folder"
                    onClick={() => handleCreate(node.name, "folder")}
                  >
                    <FaPlus />
                  </button>
                  <button
                    title="New File"
                    onClick={() => handleCreate(node.name, "file")}
                  >
                    📄
                  </button>
                  <button title="Rename" onClick={() => handleRename(node)}>
                    <FaEdit />
                  </button>
                  <button title="Delete" onClick={() => handleDelete(node)}>
                    <FaTrash />
                  </button>
                </div>
              </>
            ) : (
              <div className="file-row">
                <span
                  onClick={() => handleFileClick(node)}
                  className="node-name file"
                >
                  <FaFile /> {node.name}
                </span>
                <div className="actions">
                  <button title="Rename" onClick={() => handleRename(node)}>
                    <FaEdit />
                  </button>
                  <button title="Delete" onClick={() => handleDelete(node)}>
                    <FaTrash />
                  </button>
                </div>
              </div>
            )}
          </div>

          {node.type === "folder" &&
            expanded[currentPath] &&
            node.children &&
            node.children.length > 0 && (
              <div className="children">{renderTree(node.children, currentPath)}</div>
            )}
        </div>
      );
    });

  return <div className="folder-tree">{renderTree(data)}</div>;
};

export default FolderTree;