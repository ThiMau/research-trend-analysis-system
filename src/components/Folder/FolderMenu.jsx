import "./FolderMenu.css";

export default function FolderMenu({ folder, onRename, onDelete }) {
    return (
        <div className="folder-dropdown">
            <button onClick={() => onRename(folder)}>
                Rename
            </button>
            <button onClick={() => onDelete(folder)}>
                Delete
            </button>
        </div>
    );
}