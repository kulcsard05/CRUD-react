import React, { useState } from "react";
import "./cards.css";

function Lekerdezes() {
    const [users, setUsers] = useState([]);
    const [searchId, setSearchId] = useState("");
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [editName, setEditName] = useState("");
    const [editEmail, setEditEmail] = useState("");
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteUserId, setDeleteUserId] = useState("");
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newName, setNewName] = useState("");
    const [newEmail, setNewEmail] = useState("");

    const fetchAllUsers = () => {
        fetch("https://itmp.sulla.hu/users")
            .then((res) => res.json())
            .then((data) => {
                const formattedUsers = data.map(({id, name, email}) => ({
                    id, 
                    name, 
                    email: email || ""
                }));
                setUsers(formattedUsers);
            });
    };

    const fetchUserById = () => {
        if (!searchId.trim()) {
            alert("Kérlek, add meg az ID-t!");
            return;
        }

        fetch(`https://itmp.sulla.hu/users/${searchId}`)
            .then((res) => {
                if (!res.ok) throw new Error("Nem található ilyen ID!");
                return res.json();
            })
            .then((user) => {
                if (user && user.id && user.name) {
                    setUsers([{
                        id: user.id, 
                        name: user.name, 
                        email: user.email || ""
                    }]);
                } else {
                    setUsers([]);
                    alert("Nem található felhasználó ezzel az ID-val!");
                }
            })
            .catch((error) => {
                setUsers([]);
                alert("Hiba történt: " + error.message);
            });
    };

    const handleAddUser = (e) => {
        e.preventDefault();

        fetch('https://itmp.sulla.hu/users', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newName, email: newEmail })
        })
        .then((res) => {
            if (!res.ok) throw new Error("Nem sikerült hozzáadni!");
            return res.json();
        })
        .then((newUser) => {
            setUsers([...users, {id: newUser.id, name: newName, email: newEmail}]);
            setIsAddModalOpen(false);
            setNewName("");
            setNewEmail("");
            alert("Sikeres hozzáadás!");
        })
        .catch((error) => alert("Hiba: " + error.message));
    };

    const handleEditUser = (e) => {
        e.preventDefault();

        fetch(`https://itmp.sulla.hu/users/${editingUser.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: editName, email: editEmail })
        })
        .then((res) => {
            if (!res.ok) throw new Error("Nem sikerült frissíteni!");
            return res.json();
        })
        .then(() => {
            setUsers(users.map(user => 
                user.id === editingUser.id 
                    ? {id: user.id, name: editName, email: editEmail}
                    : user
            ));
            setIsEditModalOpen(false);
            alert("Sikeres frissítés!");
        })
        .catch((error) => alert("Hiba: " + error.message));
    };

    const handleDeleteUser = (e) => {
        e.preventDefault();

        if (!deleteUserId.trim()) {
            alert("Hiányzó ID!");
            return;
        }

        fetch(`https://itmp.sulla.hu/users/${deleteUserId}`, {
            method: 'DELETE'
        })
        .then((res) => {
            if (!res.ok) throw new Error("Nem sikerült törölni!");
            setUsers(users.filter(user => user.id !== deleteUserId));
            setIsDeleteModalOpen(false);
            setDeleteUserId("");
            alert("Sikeres törlés!");
        })
        .catch((error) => alert("Hiba: " + error.message));
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setEditName(user.name);
        setEditEmail(user.email || "");
        setIsEditModalOpen(true);
    };

    const openDeleteModal = (userId) => {
        setDeleteUserId(userId);
        setIsDeleteModalOpen(true);
    };

    return (
        <>
            <div className="container">
                <div className="row m-5 p-5 border main-container">
                    <button onClick={fetchAllUsers} className="btn btn-primary">
                        Összes adat lekérése
                    </button>

                    <input
                        type="text"
                        value={searchId}
                        onChange={(e) => setSearchId(e.target.value)}
                        placeholder="Add meg az ID-t"
                        className="form-control search-input"
                    />
                    
                    <button onClick={fetchUserById} className="btn btn-secondary">
                        Lekérés ID alapján
                    </button>

                    <button onClick={() => setIsAddModalOpen(true)} className="btn btn-success">
                        Új felhasználó hozzáadása
                    </button>

                    <div className="cards-wrapper">
                        <UserCards 
                            users={users}
                            onEdit={openEditModal}
                            onDelete={openDeleteModal}
                        />
                    </div>
                </div>
            </div>

            {isEditModalOpen && (
                <Modal onClose={() => setIsEditModalOpen(false)}>
                    <h3 className="modal-title">Felhasználó szerkesztése</h3>
                    <form onSubmit={handleEditUser}>
                        <div className="mb-3">
                            <label className="form-label">Név:</label>
                            <input 
                                type="text" 
                                className="form-control"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                required
                            />
                        </div>
                        
                        <div className="mb-3">
                            <label className="form-label">Email:</label>
                            <input 
                                type="email" 
                                className="form-control"
                                value={editEmail}
                                onChange={(e) => setEditEmail(e.target.value)}
                                required
                            />
                        </div>
                        
                        <div className="d-flex gap-2 justify-content-end">
                            <button 
                                type="button" 
                                className="btn btn-secondary"
                                onClick={() => setIsEditModalOpen(false)}
                            >
                                Mégse
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Mentés
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {isDeleteModalOpen && (
                <Modal onClose={() => {
                    setIsDeleteModalOpen(false);
                    setDeleteUserId("");
                }}>
                    <h3 className="modal-title-delete">Felhasználó törlése</h3>
                    <form onSubmit={handleDeleteUser}>
                        <div className="mb-3">
                            <p>Biztosan törölni szeretnéd ezt a felhasználót?</p>
                            
                            <div className="delete-info-box">
                                <strong>ID:</strong> {deleteUserId}
                            </div>
                        </div>
                        
                        <div className="alert alert-warning" role="alert">
                            <i className="bi bi-exclamation-triangle-fill"></i> 
                            {' '}Figyelem! Ez a művelet nem vonható vissza!
                        </div>
                        
                        <div className="d-flex gap-2 justify-content-end">
                            <button 
                                type="button" 
                                className="btn btn-secondary"
                                onClick={() => {
                                    setIsDeleteModalOpen(false);
                                    setDeleteUserId("");
                                }}
                            >
                                Mégse
                            </button>
                            <button type="submit" className="btn btn-danger">
                                Törlés
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            {isAddModalOpen && (
                <Modal onClose={() => {
                    setIsAddModalOpen(false);
                    setNewName("");
                    setNewEmail("");
                }}>
                    <h3 className="modal-title-add">Új felhasználó hozzáadása</h3>
                    <form onSubmit={handleAddUser}>
                        <div className="mb-3">
                            <label className="form-label">Név:</label>
                            <input 
                                type="text" 
                                className="form-control"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="Add meg a nevet"
                                required
                            />
                        </div>
                        
                        <div className="mb-3">
                            <label className="form-label">Email:</label>
                            <input 
                                type="email" 
                                className="form-control"
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                                placeholder="Add meg az email címet"
                                required
                            />
                        </div>
                        
                        <div className="d-flex gap-2 justify-content-end">
                            <button 
                                type="button" 
                                className="btn btn-secondary"
                                onClick={() => {
                                    setIsAddModalOpen(false);
                                    setNewName("");
                                    setNewEmail("");
                                }}
                            >
                                Mégse
                            </button>
                            <button type="submit" className="btn btn-success">
                                Hozzáadás
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </>
    );
}

const Modal = ({ children }) => {
    return (
        <div className="modal-overlay">
            <div className="modal-content">
                {children}
            </div>
        </div>
    );
};

const UserCards = ({ users, onEdit, onDelete }) => {
    return (
        <div className="user-cards-container">
            {users.map((user) => (
                <div key={user.id} className="card user-card">
                    <div className="card-body d-flex flex-column align-items-center user-card-body">
                        <div className="user-info-box">
                            <div className="user-info-content">
                                <i className="bi bi-person user-icon"></i>
                                <div className="user-details">
                                    {user.name}<br/>{user.email}
                                </div>
                            </div>
                        </div>

                        <div className="action-buttons-container">
                            <ActionButton 
                                icon="bi-eye"
                                title="View"
                                onClick={() => alert(`ID: ${user.id}\nNév: ${user.name}\nEmail: ${user.email}`)}
                            />
                            
                            <ActionButton 
                                icon="bi-pencil-square"
                                title="Edit"
                                onClick={() => onEdit(user)}
                            />
                            
                            <ActionButton 
                                icon="bi-trash3"
                                title="Delete"
                                onClick={() => onDelete(user.id)}
                            />
                        </div>

                        <div className="icon-labels">
                            <span>bi-eye</span> <span>bi-pencil-square</span> <span>bi-trash3</span>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
};

const ActionButton = ({ icon, title, onClick }) => {
    return (
        <button 
            className="action-button"
            title={title} 
            onClick={onClick}
        >
            <i className={`bi ${icon} action-icon`}></i>
        </button>
    );
};

export default Lekerdezes;