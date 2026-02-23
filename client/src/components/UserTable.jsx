import React from 'react';

const UserTable = ({ data, showActions, isPendingList, onApprove, onDeny, onDelete }) => (
    <div className="table-responsive">
        <table className="user-table">
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Contact</th>
                    {showActions && <th>Actions</th>}
                </tr>
            </thead>
            <tbody>
                {data.length > 0 ? (
                    data.map(user => (
                        <tr key={user._id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>
                                <span className={`badge badge-${user.role}`}>
                                    {user.role}
                                </span>
                            </td>
                            <td>
                                <span className={`status ${user.isApproved ? 'approved' : 'pending'}`}>
                                    {user.isApproved ? 'Active' : 'Pending Approval'}
                                </span>
                            </td>
                            <td>{user.contactNumber}</td>
                            {showActions && (
                                <td>
                                    {isPendingList ? (
                                        <>
                                            <button
                                                className="btn-action btn-approve"
                                                onClick={() => onApprove(user._id)}
                                                style={{ backgroundColor: '#27ae60', marginRight: '5px' }}
                                            >
                                                Approve
                                            </button>
                                            <button
                                                className="btn-action btn-deny"
                                                onClick={() => onDeny(user._id)}
                                                style={{ backgroundColor: '#c0392b' }}
                                            >
                                                Deny
                                            </button>
                                        </>
                                    ) : (
                                        <button
                                            className="btn-action btn-delete"
                                            onClick={() => onDelete(user._id)}
                                            style={{ backgroundColor: '#e74c3c' }}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </td>
                            )}
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan={showActions ? "6" : "5"}>No users found.</td>
                    </tr>
                )}
            </tbody>
        </table>
    </div>
);

export default UserTable;
