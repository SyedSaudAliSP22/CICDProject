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
      const taskId = addCommentForm.dataset.taskId
      const userName = document.getElementById('userName').value      
      const message = document.getElementById('commentMsg').value

    await addComment(taskId, userName, message)
    document.getElementById('commentMsg').value = '' // Clear input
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
      const response = await fetch(`${apiUrl}/comments/${taskId}`)
      const comments = await response.json()
      if (comments.comments.length > 0) {
        comments.comments.forEach(comment => displayComment(comment))
      } else {
        commentsList.innerHTML = 'No comments available for this task.'
      }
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
    commentText.textContent = comment.message
    commentDiv.appendChild(commentText)

    const editButton = document.createElement('button')
    editButton.textContent = 'Edit'
    editButton.onclick = () => editComment(comment.id, comment.message)
    commentDiv.appendChild(editButton)

    const deleteButton = document.createElement('button')
    deleteButton.textContent = 'Delete'
    deleteButton.onclick = () => deleteComment(comment.id)
    commentDiv.appendChild(deleteButton)

    commentsList.appendChild(commentDiv)
  }

  // Function to add a comment
  async function addComment (taskId, userName, message) {
    try {
      const response = await fetch(`${apiUrl}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId: parseInt(taskId),
          userName: userName,
          message: message
        })
      })
      if (response.ok) {
        const commentMsg = await response.json()
        displayComment(commentMsg) // Add new comment to the modal
      } else {
        const errorMsg = await response.json()
        console.error('An error occured trying to add a new comment:', errorMsg)
      }
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  // Function to edit a comment
  async function editComment (id, oldMsg) {
    const newMsg = prompt('Edit Comment:', oldMsg)
    if (newMsg && newMsg !== oldMsg) {
      try {
        await fetch(`${apiUrl}/comments/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                message: newMsg
            })
        })
        fetchComments(addCommentForm.dataset.taskId) // Refresh comments
      } catch (error) {
        console.error('Error editing comment:', error)
      }
    }
  }

  // Function to delete a comment
  async function deleteComment (id) {
    if (confirm('Are you sure you want to delete this comment?')) {
      try {
          await fetch(`${apiUrl}/comments/${id}`, {
              method: 'DELETE'
          })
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
