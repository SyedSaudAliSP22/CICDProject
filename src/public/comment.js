document.addEventListener('DOMContentLoaded', () => {
  const apiUrl = '.';
  const commentsModal = document.getElementById('commentsModal');
  const closeModalBtn = document.querySelector('.close');
  const commentsList = document.getElementById('commentsList');
  const addCommentForm = document.getElementById('addCommentForm');
  const sortCmtsBy = document.getElementById('sortCmtsBy');
  const currentSort = {
    value: 'default',
  };

  sortCmtsBy.addEventListener('change', async () => {
    const taskId = addCommentForm.dataset.taskId;
    commentsList.innerHTML = '';
    currentSort.value = sortCmtsBy.value;
    await cmtsFetchType(taskId);
  });

  async function cmtsFetchType(taskId) {
    switch (currentSort.value) {
      case 'mostLikedIP12Hrs':
        console.log('fetchTrendingComments');
        await fetchTrendingComments(taskId);
        break;
      case 'likedCmtsIDO':
        console.log('fetchLikedCmtsIDO');
        await fetchLikedCmtsIDO(taskId);
        break;
      case 'dislikedCmtsIDO':
        console.log('fetchDislikedCmtsIDO');
        await fetchDislikedCmtsIDO(taskId);
        break;
      default:
        console.log('fetchComments');
        await fetchComments(taskId);
    }
  }

  // Event listener for opening the modal
  document
    .getElementById('tasksTableBody')
    .addEventListener('click', async (event) => {
      if (event.target.classList.contains('view-comments-button')) {
        const taskId = event.target
          .closest('tr')
          .querySelector('.task-id').textContent;
        await openCommentsModal(taskId);
      }
    });

  // Event listener to close the modal
  closeModalBtn.onclick = () => {
    commentsModal.style.display = 'none';
  };

  // Event listener for adding a comment
  addCommentForm.onsubmit = async (event) => {
    event.preventDefault();
    // Check if user is logged in
    if (!localStorage.getItem('token')) {
      window.location.href = '/login.html';
      return;
    }

    const taskId = addCommentForm.dataset.taskId;
    const isAnonymous = document.getElementById('anonymous').checked;
    const message = document.getElementById('commentMsg').value;
    const personId = isAnonymous ? 21 : localStorage.getItem('member_id');

    const confirmMessage = isAnonymous
      ? 'You are about to post this comment anonymously. This cannot be changed later unless you delete the comment. Do you want to proceed?'
      : 'You are about to post this comment with your username. This cannot be changed later unless you delete the comment. Do you want to proceed?';

    if (confirm(confirmMessage)) {
      await addComment(taskId, personId, message);
      document.getElementById('commentMsg').value = '';
    }
  };

  // Fetch and display comments in the modal
  async function openCommentsModal(taskId) {
    commentsModal.style.display = 'block';
    addCommentForm.dataset.taskId = taskId; // Store task ID for adding comments
    await cmtsFetchType(parseInt(taskId));
  }

  async function fetchComments(taskId) {
    commentsList.innerHTML = ''; // Clear the existing comments

    try {
      const response = await fetch(`${apiUrl}/comments/${taskId}`);
      const comments = await response.json();

      if (comments.comments.length > 0) {
        const sortedComments = comments.comments.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );

        for (const comment of sortedComments) {
          await displayComment(comment);
        }
      } else {
        commentsList.innerHTML = 'No comments available for this task.';
      }
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  }

  async function fetchTrendingComments(taskId) {
    commentsList.innerHTML = ''; // Clear existing comments
    try {
      const response = await fetch(`${apiUrl}/comments/${taskId}/trending`);
      const comments = await response.json();

      if (comments.comments.length > 0) {
        const sortedComments = comments.comments.sort((a, b) => {
          const likesForA = a.votes.length;
          const likesForB = b.votes.length;

          if (likesForB !== likesForA) {
            return likesForB - likesForA; // List down most liked comments first
          }

          // If the number of likes is equal, sort by createdAt
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        for (const comment of sortedComments) {
          await displayComment(comment);
        }
      } else {
        commentsList.innerHTML =
          'There are no trending comments with the most likes in the past 12 hours.';
      }
    } catch (error) {
      console.error('Error fetching trending comments:', error);
    }
  }

  async function fetchLikedCmtsIDO(taskId) {
    commentsList.innerHTML = '';
    try {
      const response = await fetch(`${apiUrl}/comments/${taskId}/mostLiked`);
      const comments = await response.json();
      if (comments.comments.length > 0) {
        const sortedComments = comments.comments.sort((a, b) => {
          const likesForA = a.votes.length;
          const likesForB = b.votes.length;

          if (likesForB !== likesForA) {
            return likesForB - likesForA; // List down most liked comments first
          }

          // If the number of likes is equal, sort by createdAt
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        for (const comment of sortedComments) {
          await displayComment(comment);
        }
      } else {
        commentsList.innerHTML = 'No comments available for this task.';
      }
    } catch (error) {
      console.error('Error fetching most liked comments:', error);
    }
  }

  async function fetchDislikedCmtsIDO(taskId) {
    commentsList.innerHTML = '';
    try {
      const response = await fetch(`${apiUrl}/comments/${taskId}/mostDisliked`);
      const comments = await response.json();
      if (comments.comments.length > 0) {
        const sortedComments = comments.comments.sort((a, b) => {
          const dislikesForA = a.votes.length;
          const dislikesForB = b.votes.length;

          if (dislikesForB !== dislikesForA) {
            return dislikesForB - dislikesForA; // List down most disliked comments first
          }

          // If the number of dislikes is equal, sort by createdAt
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        for (const comment of sortedComments) {
          await displayComment(comment);
        }
      } else {
        commentsList.innerHTML = 'No comments available for this task.';
      }
    } catch (error) {
      console.error('Error fetching most liked comments:', error);
    }
  }

  // Function to display a comment
  async function displayComment(comment) {
    const commentDiv = document.createElement('div');
    commentDiv.classList.add('comment');
    commentDiv.setAttribute('comment-id', `${comment.id}`);

    // Header section
    const headerDiv = document.createElement('div');
    headerDiv.classList.add('comment-header');

    // Commenter Name
    const commenterName = document.createElement('span');
    commenterName.classList.add('commenter-name');
    commenterName.textContent = comment.person.name;

    // Comment created time
    const timestamp = document.createElement('span');
    timestamp.classList.add('comment-timestamp');
    const date = new Date(comment.createdAt);
    timestamp.textContent = date.toLocaleString();

    headerDiv.appendChild(commenterName);
    headerDiv.appendChild(timestamp);

    // Content section
    const contentDiv = document.createElement('div');
    contentDiv.classList.add('comment-content');
    const commentText = document.createElement('p');
    commentText.textContent = comment.message;
    contentDiv.appendChild(commentText);

    // Actions section
    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('comment-actions');

    // Votes div
    const votesDiv = document.createElement('div');
    votesDiv.classList.add('votes');

    // fill the like icon when user hovers over the icon
    const likeIcon = document.createElement('i');
    likeIcon.classList.add('bi', 'bi-hand-thumbs-up', 'likeIcon');
    likeIcon.addEventListener('mouseenter', () => {
      likeIcon.classList.remove('bi-hand-thumbs-up');
      likeIcon.classList.add('bi-hand-thumbs-up-fill');
    });
    // remove the fill icon when user moves the mouse away from the like icon
    likeIcon.addEventListener('mouseleave', (e) => {
      if (!e.target.classList.contains('active')) {
        likeIcon.classList.remove('bi-hand-thumbs-up-fill');
        likeIcon.classList.add('bi-hand-thumbs-up');
      }
    });

    // Number of likes for a comment
    const noOfLikes = document.createElement('span');
    noOfLikes.classList.add('likeCounts');
    const commentId = commentDiv.getAttribute('comment-id');
    const personId = localStorage.getItem('member_id');

    // get the number of likes and dislikes for a comment
    const { voteCounts, userVote } = await getVotesForComment(
      commentId,
      personId
    );
    // display the number of likes for a comment
    noOfLikes.textContent = voteCounts.LIKE ? voteCounts.LIKE : 0;

    // Show the filled icon if logged in user has already liked the comment
    if (userVote && userVote.voteType === 'LIKE') {
      likeIcon.classList.remove('bi-hand-thumbs-up');
      likeIcon.classList.add('bi-hand-thumbs-up-fill', 'active');
    }

    votesDiv.append(likeIcon, noOfLikes);

    // show dislike icon
    const dislikeIcon = document.createElement('i');
    dislikeIcon.classList.add('bi', 'bi-hand-thumbs-down', 'dislikeIcon');

    // fill the dislike icon when user hovers over the dislike icon
    dislikeIcon.addEventListener('mouseenter', () => {
      dislikeIcon.classList.remove('bi-hand-thumbs-down');
      dislikeIcon.classList.add('bi-hand-thumbs-down-fill');
    });
    // unfill the dislike icon when user moves the mouse away from the dislike icon
    dislikeIcon.addEventListener('mouseleave', (e) => {
      if (!e.target.classList.contains('active')) {
        dislikeIcon.classList.remove('bi-hand-thumbs-down-fill');
        dislikeIcon.classList.add('bi-hand-thumbs-down');
      }
    });

    // Display the number of dislikes
    const noOfDislikes = document.createElement('span');
    noOfDislikes.classList.add('dislikeCounts');
    noOfDislikes.textContent = voteCounts.DISLIKE ? voteCounts.DISLIKE : 0;

    // If user has disliked this comment already, show the filled disliked icon
    if (userVote && userVote.voteType === 'DISLIKE') {
      dislikeIcon.classList.remove('bi-hand-thumbs-down');
      dislikeIcon.classList.add('bi-hand-thumbs-down-fill', 'active');
    }

    votesDiv.append(dislikeIcon, noOfDislikes);

    actionsDiv.appendChild(votesDiv);

    // Buttons div
    const buttonsDiv = document.createElement('div');
    buttonsDiv.classList.add('comment-buttons');

    // This logic checks who's the logged in user, to display the edit and delete buttons for the comments that was created by them.
    // Comments not created by this logged in user won't have the delete or edit buttons.
    const loggedInUserId = localStorage.getItem('member_id');
    if (
      loggedInUserId &&
      parseInt(loggedInUserId) === comment.actualCommenter.id
    ) {
      const editButton = document.createElement('button');
      editButton.textContent = 'Edit';
      editButton.classList.add('comment-btn');
      editButton.onclick = () => editComment(comment.id, comment.message);

      const deleteButton = document.createElement('button');
      deleteButton.textContent = 'Delete';
      deleteButton.classList.add('comment-btn');
      deleteButton.onclick = () => deleteComment(comment.id);

      buttonsDiv.appendChild(editButton);
      buttonsDiv.appendChild(deleteButton);
    }
    actionsDiv.appendChild(buttonsDiv);

    // Assemble all sections
    commentDiv.appendChild(headerDiv);
    commentDiv.appendChild(contentDiv);
    commentDiv.appendChild(actionsDiv);

    commentsList.appendChild(commentDiv);
  }

  // Implement a logic to ensure that an user can only like or dislike each comments one time!
  commentsList.addEventListener('click', async (event) => {
    if (event.target.classList.contains('likeIcon')) {
      const votesDiv = event.target.closest('.votes');
      const likeCount = votesDiv.querySelector('.likeCounts');
      const dislikeCount = votesDiv.querySelector('.dislikeCounts');
      const dislikeIcon = votesDiv.querySelector('.dislikeIcon');

      // Reset dislike if it's active
      if (dislikeIcon.classList.contains('active')) {
        dislikeIcon.classList.remove('active', 'bi-hand-thumbs-down-fill');
        dislikeIcon.classList.add('bi-hand-thumbs-down');
        dislikeCount.textContent = parseInt(dislikeCount.textContent) - 1;
      }

      // Toggle like
      event.target.classList.toggle('active');
      if (event.target.classList.contains('active')) {
        event.target.classList.remove('bi-hand-thumbs-up');
        event.target.classList.add('bi-hand-thumbs-up-fill');
        likeCount.textContent = parseInt(likeCount.textContent) + 1;

        const commentDiv = event.target.closest('.comment');
        const commentId = commentDiv.getAttribute('comment-id');
        const personId = localStorage.getItem('member_id');

        await addVote(commentId, personId, 'LIKE');
      } else {
        event.target.classList.remove('bi-hand-thumbs-up-fill');
        event.target.classList.add('bi-hand-thumbs-up');
        likeCount.textContent = parseInt(likeCount.textContent) - 1;

        const commentDiv = event.target.closest('.comment');
        const commentId = commentDiv.getAttribute('comment-id');
        const personId = localStorage.getItem('member_id');

        await removeVote(commentId, personId);
      }
    } else if (event.target.classList.contains('dislikeIcon')) {
      const votesDiv = event.target.closest('.votes');
      const dislikeCount = votesDiv.querySelector('.dislikeCounts');
      const likeCount = votesDiv.querySelector('.likeCounts');
      const likeIcon = votesDiv.querySelector('.likeIcon');

      // Reset like if it's active
      if (likeIcon.classList.contains('active')) {
        likeIcon.classList.remove('active', 'bi-hand-thumbs-up-fill');
        likeIcon.classList.add('bi-hand-thumbs-up');
        likeCount.textContent = parseInt(likeCount.textContent) - 1;
      }

      // Toggle dislike
      event.target.classList.toggle('active');
      if (event.target.classList.contains('active')) {
        event.target.classList.remove('bi-hand-thumbs-down');
        event.target.classList.add('bi-hand-thumbs-down-fill');
        dislikeCount.textContent = parseInt(dislikeCount.textContent) + 1;

        const commentDiv = event.target.closest('.comment');
        const commentId = commentDiv.getAttribute('comment-id');
        const personId = localStorage.getItem('member_id');

        await addVote(commentId, personId, 'DISLIKE');
      } else {
        event.target.classList.remove('bi-hand-thumbs-down-fill');
        event.target.classList.add('bi-hand-thumbs-down');
        dislikeCount.textContent = parseInt(dislikeCount.textContent) - 1;

        const commentDiv = event.target.closest('.comment');
        const commentId = commentDiv.getAttribute('comment-id');
        const personId = localStorage.getItem('member_id');

        await removeVote(commentId, personId);
      }
    }
  });

  // Function to add a comment
  async function addComment(taskId, personId, message) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login.html';
        alert('Please login first');
        return;
      }

      const response = await fetch(`${apiUrl}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          taskId: parseInt(taskId),
          personId: parseInt(personId),
          message: message,
        }),
      });

      if (response.ok) {
        const comment = await response.json();
        await cmtsFetchType(parseInt(taskId));
      } else {
        const errorMsg = await response.json();
        console.error(
          'An error occured trying to add a new comment:',
          errorMsg
        );
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  }

  // Function to edit a comment
  async function editComment(id, oldMsg) {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login.html';
      return;
    }

    const newMsg = prompt('Edit Comment:', oldMsg);
    if (newMsg && newMsg !== oldMsg) {
      try {
        await fetch(`${apiUrl}/comments/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
             Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            message: newMsg,
          }),
        });
        await cmtsFetchType(parseInt(addCommentForm.dataset.taskId));
      } catch (error) {
        console.error('Error editing comment:', error);
      }
    }
  }

  // Function to delete a comment
  async function deleteComment(id) {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/login.html';
      return;
    }

    if (confirm('Are you sure you want to delete this comment?')) {
      try {
        await fetch(`${apiUrl}/comments/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        await cmtsFetchType(parseInt(addCommentForm.dataset.taskId));
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  }

  // Fucntion to display the number of likes and dislikes for each comment
  async function getVotesForComment(commentId, personId) {
    try {
      const response = await fetch(`${apiUrl}/votes/${commentId}/${personId}`);
      const data = await response.json();
      return {
        voteCounts: data.voteCounts.reduce(
          (acc, count) => {
            acc[count.voteType] = count._count.voteType;
            return acc;
          },
          { LIKE: 0, DISLIKE: 0 }
        ),
        userVote: data.userVote,
      };
    } catch (error) {
      console.error('Error fetching votes for comments:', error);
    }
  }

  // Function to reflect user's comment likings and dislikings
  async function addVote(commentId, personId, voteType) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login.html';
        return;
      }

      const response = await fetch(`${apiUrl}/votes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          commentId: parseInt(commentId),
          personId: parseInt(personId),
          voteType: voteType,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to add vote');
      }

      return await response.json();
    } catch (error) {
      console.error('Error adding vote:', error);
    }
  }

  // Function to remove like or dislike for a comment
  async function removeVote(commentId, personId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login.html';
        return;
      }

      const response = await fetch(`${apiUrl}/votes/${commentId}/${personId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to remove vote');
      }

      return true;
    } catch (error) {
      console.error('Error removing vote:', error);
      return false;
    }
  }

  // Close the modal if clicked outside of it
  window.onclick = (event) => {
    if (event.target == commentsModal) {
      commentsModal.style.display = 'none';
    }
  };
});
