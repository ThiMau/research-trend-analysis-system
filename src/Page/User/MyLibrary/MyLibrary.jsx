import "./MyLibrary.css";
import { useState } from "react";
import Folder from "../../../components/Folder/Folder";
import LibraryDialog from "../../../components/Folder/LibraryDialog";
import bookmarkService from "../../../Services/bookmarkService";

export default function MyLibrary() {

    const [papers, setPapers] = useState([]);
    const [selectedFolder, setSelectedFolder] = useState(null);
    const [dialogConfig, setDialogConfig] = useState({
        open: false,
        title: "",
        message: "",
        type: "confirm",
        defaultValue: "",
        onConfirm: () => {}
    });

    const handleFolderChange = (folder, paperList) => {
        setSelectedFolder(folder);
        setPapers(paperList);
    };

    const handleEditNote = (paper) => {
        setDialogConfig({
            open: true,
            title: "Edit Note",
            message: `Edit note for "${paper.title}":`,
            type: "prompt",
            defaultValue: paper.note || "",
            onConfirm: async (newNote) => {
                try {
                    await bookmarkService.updateNote(paper.bookmarkId, newNote.trim());
                    setPapers(prev => prev.map(p => p.bookmarkId === paper.bookmarkId ? { ...p, note: newNote.trim() } : p));
                } catch (err) {
                    console.error(err);
                    alert("Failed to update note");
                }
                setDialogConfig(prev => ({ ...prev, open: false }));
            }
        });
    };

    const handleRemovePaper = (bookmarkId, paperTitle) => {
        setDialogConfig({
            open: true,
            title: "Remove Paper",
            message: `Are you sure you want to remove "${paperTitle}" from this folder?`,
            type: "confirm",
            defaultValue: "",
            onConfirm: async () => {
                try {
                    await bookmarkService.removeBookmark(bookmarkId);
                    setPapers(prev => prev.filter(p => p.bookmarkId !== bookmarkId));
                } catch (err) {
                    console.error(err);
                    alert("Failed to remove paper");
                }
                setDialogConfig(prev => ({ ...prev, open: false }));
            }
        });
    };


    return (
        <div className="library-page">

            <div className="library-content">


                <Folder
                    onFolderChange={handleFolderChange}
                />


                <div className="library-main">


                    <div className="library-header">

                        <h2>
                            {selectedFolder?.folderName || "My Library"}
                        </h2>

                        <p>
                            {papers.length} saved papers
                        </p>

                    </div>


                    <table className="library-table">

                        <thead>

                            <tr>

                                <th>
                                    TITLE & ABSTRACT
                                </th>

                                <th>
                                    METADATA
                                </th>

                                <th>
                                    NOTE
                                </th>

                                <th>
                                    ACTIONS
                                </th>

                            </tr>

                        </thead>


                        <tbody>


                            {
                                papers.length === 0 ?

                                    <tr>

                                        <td
                                            colSpan="4"
                                            className="library-empty"
                                        >

                                            No papers in this folder.

                                        </td>

                                    </tr>


                                    :

                                    papers.map(paper => (

                                        <tr key={paper.bookmarkId}>


                                            <td>

                                                <h4>
                                                    {paper.title}
                                                </h4>

                                                <p>
                                                    {paper.paperAbstract?.slice(0, 120)}
                                                    ...
                                                </p>

                                            </td>



                                            <td>

                                                <div className="library-meta">

                                                    <span>
                                                        {paper.authors?.[0]?.fullName || "Unknown"}
                                                    </span>

                                                    <span>
                                                        {paper.publicationYear}
                                                    </span>

                                                    <span>
                                                        {paper.journalName}
                                                    </span>

                                                </div>

                                            </td>



                                            <td>

                                                {paper.note || "-"}

                                            </td>



                                            <td className="library-actions-cell">
                                                <button
                                                    className="library-edit-btn"
                                                    onClick={() => handleEditNote(paper)}
                                                >
                                                    Edit Note
                                                </button>
                                                <button
                                                    className="library-remove-btn"
                                                    onClick={() => handleRemovePaper(paper.bookmarkId, paper.title)}
                                                >
                                                    Remove
                                                </button>
                                            </td>


                                        </tr>


                                    ))

                            }


                        </tbody>


                    </table>


                </div>


            </div>

            <LibraryDialog
                open={dialogConfig.open}
                title={dialogConfig.title}
                message={dialogConfig.message}
                type={dialogConfig.type}
                defaultValue={dialogConfig.defaultValue}
                onClose={() => setDialogConfig(prev => ({ ...prev, open: false }))}
                onConfirm={dialogConfig.onConfirm}
            />
        </div>
    )

}