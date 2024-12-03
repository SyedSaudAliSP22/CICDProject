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
    // Check if user is logged in
    if (!localStorage.getItem('token')) {
      window.location.href = '/login.html'
      return
    }

    const taskId = addCommentForm.dataset.taskId
    const isAnonymous = document.getElementById('anonymous').checked
    const message = document.getElementById('commentMsg').value
    const personId = isAnonymous ? 21 : localStorage.getItem('member_id')
    
    const confirmMessage = isAnonymous
      ? "You are about to post this comment anonymously. This cannot be changed later unless you delete the comment. Do you want to proceed?"
      : "You are about to post this comment with your username. This cannot be changed later unless you delete the comment. Do you want to proceed?";

    if (confirm(confirmMessage)) {
      await addComment(taskId, personId, message)
      document.getElementById('commentMsg').value = '' // Clear input
    }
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
    commentDiv.setAttribute('comment-id', `${comment.id}`)

    // Header section
    const headerDiv = document.createElement('div')
    headerDiv.classList.add('comment-header')

    const commenterName = document.createElement('span')
    commenterName.classList.add('commenter-name')
    commenterName.textContent = comment.person.name

    const timestamp = document.createElement('span')
    timestamp.classList.add('comment-timestamp')
    const date = new Date(comment.createdAt)
    timestamp.textContent = date.toLocaleString()

    headerDiv.appendChild(commenterName)
    headerDiv.appendChild(timestamp)

    // Content section
    const contentDiv = document.createElement('div')
    contentDiv.classList.add('comment-content')
    const commentText = document.createElement('p')
    commentText.textContent = comment.message
    contentDiv.appendChild(commentText)

    // Actions section
    const actionsDiv = document.createElement('div')
    actionsDiv.classList.add('comment-actions')

    // Votes div
    const votesDiv = document.createElement('div')
    votesDiv.classList.add('votes')

    const likeIcon = document.createElement('i')
    likeIcon.classList.add('bi', 'bi-hand-thumbs-up', 'likeIcon')
    likeIcon.addEventListener('mouseenter', () => {
        likeIcon.classList.remove('bi-hand-thumbs-up');
        likeIcon.classList.add('bi-hand-thumbs-up-fill');
    });
    likeIcon.addEventListener('mouseleave', (e) => {
        if (!e.target.classList.contains('active')) {
            likeIcon.classList.remove('bi-hand-thumbs-up-fill');
            likeIcon.classList.add('bi-hand-thumbs-up');
        }
    });

    const noOfLikes = document.createElement('span')
    noOfLikes.classList.add('likeCounts')
    noOfLikes.textContent = '0'

    votesDiv.append(likeIcon, noOfLikes)

    const dislikeIcon = document.createElement('i')
    dislikeIcon.classList.add('bi', 'bi-hand-thumbs-down', 'dislikeIcon')
    dislikeIcon.addEventListener('mouseenter', () => {
        dislikeIcon.classList.remove('bi-hand-thumbs-down');
        dislikeIcon.classList.add('bi-hand-thumbs-down-fill');
    });
    dislikeIcon.addEventListener('mouseleave', (e) => {
        if (!e.target.classList.contains('active')) {
            dislikeIcon.classList.remove('bi-hand-thumbs-down-fill');
            dislikeIcon.classList.add('bi-hand-thumbs-down');
        }
    });

    const noOfDislikes = document.createElement('span')
    noOfDislikes.classList.add('dislikeCounts')
    noOfDislikes.textContent = '0'

    votesDiv.append(dislikeIcon, noOfDislikes)

    actionsDiv.appendChild(votesDiv)

    // Buttons div
    const buttonsDiv = document.createElement('div')
    buttonsDiv.classList.add('comment-buttons')

    const loggedInUserId = localStorage.getItem('member_id')
    if (loggedInUserId && parseInt(loggedInUserId) === comment.actualCommenter.id) {
      const editButton = document.createElement('button')
      editButton.textContent = 'Edit'
      editButton.classList.add('comment-btn')
      editButton.onclick = () => editComment(comment.id, comment.message)

      const deleteButton = document.createElement('button')
      deleteButton.textContent = 'Delete'
      deleteButton.classList.add('comment-btn')
      deleteButton.onclick = () => deleteComment(comment.id)

      buttonsDiv.appendChild(editButton)
      buttonsDiv.appendChild(deleteButton)
    }
    actionsDiv.appendChild(buttonsDiv)

    // Assemble all sections
    commentDiv.appendChild(headerDiv)
    commentDiv.appendChild(contentDiv)
    commentDiv.appendChild(actionsDiv)

    commentsList.appendChild(commentDiv)
  }

  commentsList.addEventListener('click', event => {
  if (event.target.classList.contains('likeIcon')) {
    const votesDiv = event.target.closest('.votes')
    const likeCount = votesDiv.querySelector('.likeCounts')
    const dislikeCount = votesDiv.querySelector('.dislikeCounts')
    const dislikeIcon = votesDiv.querySelector('.dislikeIcon')

    // Reset dislike if it's active
    if (dislikeIcon.classList.contains('active')) {
      dislikeIcon.classList.remove('active', 'bi-hand-thumbs-down-fill')
      dislikeIcon.classList.add('bi-hand-thumbs-down')
      dislikeCount.textContent = parseInt(dislikeCount.textContent) - 1
    }

    // Toggle like
    event.target.classList.toggle('active')
    if (event.target.classList.contains('active')) {
      event.target.classList.remove('bi-hand-thumbs-up')
      event.target.classList.add('bi-hand-thumbs-up-fill')
      likeCount.textContent = parseInt(likeCount.textContent) + 1
    } else {
      event.target.classList.remove('bi-hand-thumbs-up-fill')
      event.target.classList.add('bi-hand-thumbs-up')
      likeCount.textContent = parseInt(likeCount.textContent) - 1
    }
  } else if (event.target.classList.contains('dislikeIcon')) {
    const votesDiv = event.target.closest('.votes')
    const dislikeCount = votesDiv.querySelector('.dislikeCounts')
    const likeCount = votesDiv.querySelector('.likeCounts')
    const likeIcon = votesDiv.querySelector('.likeIcon')

    // Reset like if it's active
    if (likeIcon.classList.contains('active')) {
      likeIcon.classList.remove('active', 'bi-hand-thumbs-up-fill')
      likeIcon.classList.add('bi-hand-thumbs-up')
      likeCount.textContent = parseInt(likeCount.textContent) - 1
    }

    // Toggle dislike
    event.target.classList.toggle('active')
    if (event.target.classList.contains('active')) {
      event.target.classList.remove('bi-hand-thumbs-down')
      event.target.classList.add('bi-hand-thumbs-down-fill')
      dislikeCount.textContent = parseInt(dislikeCount.textContent) + 1
    } else {
      event.target.classList.remove('bi-hand-thumbs-down-fill')
      event.target.classList.add('bi-hand-thumbs-down')
      dislikeCount.textContent = parseInt(dislikeCount.textContent) - 1
    }
  }
})

  // Function to add a comment
  async function addComment (taskId, personId, message) {
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        window.location.href = '/login.html'
        alert('Please login first')
        return
      }

      // Add these console logs here
      console.log('Token:', token)
      console.log('Authorization header:', `Bearer ${token}`)

      const response = await fetch(`${apiUrl}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          taskId: parseInt(taskId),
          personId: parseInt(personId),
          message: message
        })
      })

      if (response.ok) {
        const comment = await response.json()
        fetchComments(parseInt(taskId))
      } else {
        const errorMsg = await response.json()
        console.error('An error occured trying to add a new comment:', errorMsg)
      }
    } catch (error) {
      console.error('Error adding comment:', error)
    }
  }

  // Function to edit a comment
  async function editComment(id, oldMsg) {
    const token = localStorage.getItem('token')
    if (!token) {
      window.location.href = '/login.html'
      return
    }

    const newMsg = prompt('Edit Comment:', oldMsg)
    if (newMsg && newMsg !== oldMsg) {
      try {
        await fetch(`${apiUrl}/comments/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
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
  async function deleteComment(id) {
    const token = localStorage.getItem('token')
    if (!token) {
      window.location.href = '/login.html'
      return
    }


    if (confirm('Are you sure you want to delete this comment?')) {
      try {
        await fetch(`${apiUrl}/comments/${id}`, {
          method: 'DELETE',
          headers: {
          'Authorization': `Bearer ${token}`
          }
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
