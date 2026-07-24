import { useState, useEffect } from "react";
import "./LibraryDialog.css";

export default function LibraryDialog({
    open,
    title,
    message,
    type = "confirm",
    defaultValue = "",
    placeholder = "Enter value...",
    onClose,
    onConfirm
}) {
    const [inputValue, setInputValue] = useState("");

    useEffect(() => {
        if (open) {
            setInputValue(defaultValue);
        }
    }, [open, defaultValue]);

    if (!open) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (type === "prompt") {
            onConfirm(inputValue);
        } else {
            onConfirm();
        }
    };

    return (
        <div className="library-dialog-overlay">
            <div className="library-dialog-box">
                <h3 className="library-dialog-title">{title}</h3>
                {message && <p className="library-dialog-message">{message}</p>}
                
                <form onSubmit={handleSubmit}>
                    {type === "prompt" && (
                        <input
                            type="text"
                            className="library-dialog-input"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder={placeholder}
                            autoFocus
                        />
                    )}
                    
                    <div className="library-dialog-actions">
                        <button
                            type="button"
                            className="library-dialog-cancel-btn"
                            onClick={onClose}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className={`library-dialog-confirm-btn ${type === "confirm" && title.toLowerCase().includes("delete") ? "delete-action" : ""}`}
                        >
                            Confirm
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
