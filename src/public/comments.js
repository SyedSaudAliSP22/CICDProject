document.addEventListener('DOMContentLoaded', () => {
  const commentsModal = document.getElementById('commentsModal')
  const closeModalBtn = document.querySelector('.close')
  const commentsList = document.getElementById('commentsList')
  const addCommentForm = document.getElementById('addCommentForm')

  // Event listener for opening the modal
  document
    .getElementById('tasksTableBody')
    .addEventListener('click', async event => {
      if (event.target.classList.contains('view-comments-button')) {
        const taskId = event.target
          .closest('tr')
          .querySelector('.task-id').textContent
        await openCommentsModal(taskId)
      }
    })

  // Event listener to close the modal
  closeModalBtn.onclick = () => {
    commentsModal.style.display = 'none'
  }

  // Event listener for adding a comment
  addCommentForm.onsubmit = async event => {
    event.preventDefault()
    const newCommentText = document.getElementById('newComment').value
    const taskId = addCommentForm.dataset.taskId
    await addComment(taskId, newCommentText)
    document.getElementById('newComment').value = '' // Clear input
  }

  // Fetch and display comments in the modal
  async function openCommentsModal (taskId) {
    commentsModal.style.display = 'block'
    addCommentForm.dataset.taskId = taskId // Store task ID for adding comments
    await fetchComments(taskId)
  }

  // Function to fetch comments from the backend
  async function fetchComments (taskId) {
    commentsList.innerHTML = '' // Clear existing comments
    try {
      const response = await fetch(`/comments?taskId=${taskId}`)
      const comments = await response.json()
      comments.forEach(comment => displayComment(comment))
    } catch (error) {
      console.error('Error fetching comments:', error)
    }
  }

  // Function to display a comment
  function displayComment (comment) {
    const commentDiv = document.createElement('div')
    commentDiv.classList.add('comment')
    commentDiv.dataset.commentId = comment.id

    const commentText = document.createElement('p')
    commentText.textContent = comment.text
    commentDiv.appendChild(commentText)

    const editButton = document.createElement('button')
    editButton.textContent = 'Edit'
    editButton.onclick = () => editComment(comment.id, comment.text)
    commentDiv.appendChild(editButton)

    const deleteButton = document.createElement('button')
    deleteButton.textContent = 'Delete'
    deleteButton.onclick = () => deleteComment(comment.id)
    commentDiv.appendChild(deleteButton)

    commentsList.appendChild(commentDiv)
  }

  // Function to add a comment
  async function addComment (taskId, text) {
    try {
      const response = await fetch('/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskId, text })
      })
      const newComment = await response.json()
      displayComment(newComment) // Add new comment to the modal
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  // Function to edit a comment
  async function editComment (commentId, oldText) {
    const newText = prompt('Edit Comment:', oldText)
    if (newText && newText !== oldText) {
      try {
        await fetch(`/comments/${commentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: newText })
        })
        fetchComments(addCommentForm.dataset.taskId) // Refresh comments
      } catch (error) {
        console.error('Error editing comment:', error)
      }
    }
  }

  // Function to delete a comment
  async function deleteComment (commentId) {
    if (confirm('Are you sure you want to delete this comment?')) {
      try {
        await fetch(`/comments/${commentId}`, { method: 'DELETE' })
        fetchComments(addCommentForm.dataset.taskId) // Refresh comments
      } catch (error) {
        console.error('Error deleting comment:', error)
      }
    }
  }

  // Close the modal if clicked outside of it
  window.onclick = event => {
    if (event.target == commentsModal) {
      commentsModal.style.display = 'none'
    }
  }
})
