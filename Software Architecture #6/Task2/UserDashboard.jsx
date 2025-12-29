// UserDashboard.jsx - REFACTORED VERSION
import React from 'react';
import { useDashboardData } from './hooks/useDashboardData';
import { usePostFilters } from './hooks/usePostFilters';
import { usePostEditor } from './hooks/usePostEditor';
import { useDeleteModal } from './hooks/useDeleteModal';
import DashboardHeader from './components/DashboardHeader';
import StatsCards from './components/StatsCards';
import PostFilters from './components/PostFilters';
import PostList from './components/PostList';
import DeleteModal from './components/DeleteModal';
import { LoadingState, ErrorState } from './components/LoadingState';

export default function UserDashboard({ userId }) {
  // Fetch all dashboard data
  const {
    user,
    posts,
    notifications,
    stats,
    loading,
    error,
    updatePost,
    deletePost,
    markNotificationAsRead
  } = useDashboardData(userId);

  // Handle post filtering and sorting
  const {
    filteredPosts,
    filter,
    setFilter,
    sortBy,
    setSortBy,
    searchTerm,
    setSearchTerm
  } = usePostFilters(posts);

  // Handle post editing
  const {
    editingPost,
    editTitle,
    setEditTitle,
    editContent,
    setEditContent,
    startEditing,
    cancelEditing,
    saveEdit
  } = usePostEditor(updatePost);

  // Handle delete modal
  const {
    showModal,
    itemToDelete,
    openModal,
    closeModal,
    confirmDelete
  } = useDeleteModal(deletePost);

  // Loading and error states
  if (loading && !user) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
      <DashboardHeader
        user={user}
        notifications={notifications}
        onNotificationRead={markNotificationAsRead}
      />

      <StatsCards stats={stats} />

      <PostFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        filter={filter}
        onFilterChange={setFilter}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      <PostList
        posts={filteredPosts}
        loading={loading}
        editingPost={editingPost}
        editTitle={editTitle}
        editContent={editContent}
        onEditTitleChange={setEditTitle}
        onEditContentChange={setEditContent}
        onStartEdit={startEditing}
        onSaveEdit={saveEdit}
        onCancelEdit={cancelEditing}
        onDelete={openModal}
      />

      <DeleteModal
        isOpen={showModal}
        item={itemToDelete}
        onConfirm={confirmDelete}
        onCancel={closeModal}
      />
    </div>
  );
}
