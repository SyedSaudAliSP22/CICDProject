document.addEventListener('DOMContentLoaded', () => {
  const apiUrl = '.';
  const commentsModal = document.getElementById('commentsModal');
  const closeModalBtn = document.querySelector('.close');
  const commentsList = document.getElementById('commentsList');
  const addCommentForm = document.getElementById('addCommentForm');
  const sortCmtsBy = document.getElementById('sortCmtsBy');

const linkModal = document.getElementById('linkInsertModal')
const attachLinkBtn = document.getElementById('attachLinkBtn')
const linkForm = document.getElementById('linkInsertForm')
const linkCancelBtn = document.getElementById('linkCancelBtn')
const attachmentLinkInput = document.getElementById('attachmentLink')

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
    const fileInput = document.getElementById('fileUploads')
    const attachFileBtn = document.getElementById('attachFileBtn')
    const files = [...fileInput.files]

    const confirmMessage = isAnonymous
      ? 'You are about to post this comment anonymously. This cannot be changed later unless you delete the comment. Do you want to proceed?'
      : 'You are about to post this comment with your username. This cannot be changed later unless you delete the comment. Do you want to proceed?';

    if (confirm(confirmMessage)) {
      await addComment(taskId, personId, message, files);
      document.getElementById('commentMsg').value = '';
      fileInput.value = '';
    }
  };

  // Fetch and display comments in the modal
  async function openCommentsModal(taskId) {
    commentsModal.style.display = 'block';
    addCommentForm.dataset.taskId = taskId; // Store task ID for adding comments
    await cmtsFetchType(parseInt(taskId));
    await loadAnalytics(parseInt(taskId));
  }

   // Analytics Functions
  async function loadAnalytics(taskId) {
    const analyticsSection = document.querySelector('.analytics-section');
    analyticsSection.style.display = 'block';

    // Load initial attachment analytics
    await loadAttachmentAnalytics(taskId);

    // Set up tab switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        btn.classList.add('active');
        const tabId = btn.dataset.tab + 'Analytics';
        document.getElementById(tabId).classList.add('active');
        
        if (btn.dataset.tab === 'attachments') {
          await loadAttachmentAnalytics(taskId);
        } else {
          await loadReplyAnalytics(taskId);
        }
      });
    });
  }

  async function loadAttachmentAnalytics(taskId) {
    const response = await fetch(`${apiUrl}/comments/task/${taskId}/attachments`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    const data = await response.json();
    
    // Render summary cards
    const summaryHTML = `
      <div class="metric-card">
        <h4>Total Files</h4>
        <p>${data.summary.totalFiles}</p>
      </div>
      <div class="metric-card">
        <h4>Contributors</h4>
        <p>${data.summary.uniqueContributors}</p>
      </div>
    `;
    document.querySelector('#attachmentsAnalytics .summary-cards').innerHTML = summaryHTML;
    
    // Render file type breakdown
    const typeHTML = data.summary.fileTypes.map(type => `
      <div class="type-card">
        <h4>${type.type === 'image' ? 'Image' : 'Video'}</h4>
        <p>${type.type == 'image' ? 'Image' : 'Video'} files uploaded: ${type.count}</p>
        <p>Top Contributors:</p>
        <ul>
          ${type.topContributors.map(c => 
            `<li>${c.name} (${c.count} files)</li>`
          ).join('')}
        </ul>
      </div>
    `).join('');
    document.querySelector('#attachmentsAnalytics .type-breakdown').innerHTML = typeHTML;
  }

  async function loadReplyAnalytics(taskId) {
    const response = await fetch(`${apiUrl}/comments/task/${taskId}/replies`, {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    const data = await response.json();
    
    // Render overall metrics
    const metricsHTML = `
      <div class="metric-card">
        <h4>Total Replies</h4>
        <p>${data.overallMetrics.totalReplies}</p>
      </div>
      <div class="metric-card">
        <h4>Avg Replies per Comment</h4>
        <p>${data.overallMetrics.avgRepliesPerComment.toFixed(1)}</p>
      </div>
      <div class="metric-card">
        <h4>Avg Reply Time</h4>
        <p>${(data.overallMetrics.avgReplyTimeMs / (1000 * 60)).toFixed(1)} minutes</p>
      </div>
    `;
    document.querySelector('#repliesAnalytics .overall-metrics').innerHTML = metricsHTML;
    
    // Render engagement breakdown
    const engagementHTML = `
      <h3 class="engagement-title">Top 5 Most Engaged Comments</h3>
      <div class="engagement-cards">
      ${data.mostEngagedComments.map(comment => `
      <div class="engagement-card">
        <h4>Comment by ${comment.originalCommenter}</h4>
        <div class="comment-content">
          <p class="comment-message"><strong>Message:</strong> ${comment.message}</p>
        </div>
        <div class="engagement-metrics">
          <p><strong>Replies:</strong> ${comment.metrics.replyCount}</p>
          <p><strong>Engagement Score:</strong> ${comment.metrics.engagementScore}</p>
        </div>
        <div class="responders-section">
          <p><strong>Top Responders:</strong></p>
          <ul class="responders-list">
            ${comment.topResponders.map(r =>
      `<li>${r.name} (${r.count} ${r.count === 1 ? 'reply' : 'replies'})</li>`
    ).join('')}
          </ul>
        </div>
      </div>
    `).join('')}
    </div>
    `;
    document.querySelector('#repliesAnalytics .engagement-breakdown').innerHTML = engagementHTML;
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
    
    if (comment.commentAttachment && comment.commentAttachment.length > 0) {
    const attachmentPreviewBtn = document.createElement('button');
    attachmentPreviewBtn.classList.add('view-attachments-btn');
    attachmentPreviewBtn.innerHTML = `<i class="bi bi-images"></i> View Attachments (${comment.commentAttachment.length})`;
    
    const attachmentsDiv = document.createElement('div');
    attachmentsDiv.classList.add('attachments-container');
    attachmentsDiv.style.display = 'none';

    comment.commentAttachment.forEach(attachment => {
      const thumbnail = document.createElement('div');
      thumbnail.classList.add('attachment-thumbnail');
      
      if (attachment.fileType.startsWith('image/')) {
        const img = document.createElement('img');
        img.src = attachment.fileUrl;
        img.alt = attachment.fileName;
        thumbnail.appendChild(img);
        
        const fileName = document.createElement('span');
        fileName.classList.add('file-name');
        fileName.textContent = attachment.fileName;
        thumbnail.appendChild(fileName);
        
        thumbnail.onclick = () => showLargeImage(attachment.fileUrl, attachment.fileName);
      } else if (attachment.fileType.startsWith('video/')) {
        const video = document.createElement('video');
        video.src = attachment.fileUrl;
        video.controls = true;
        thumbnail.appendChild(video);
        
        const fileName = document.createElement('span');
        fileName.classList.add('file-name');
        fileName.textContent = attachment.fileName;
        thumbnail.appendChild(fileName);
      }

      attachmentsDiv.appendChild(thumbnail);
    });

    attachmentPreviewBtn.onclick = () => {
      const isHidden = attachmentsDiv.style.display === 'none';
      attachmentsDiv.style.display = isHidden ? 'flex' : 'none';
      attachmentPreviewBtn.innerHTML = isHidden ? 
        `<i class="bi bi-images"></i> Hide Attachments (${comment.commentAttachment.length})` : 
        `<i class="bi bi-images"></i> View Attachments (${comment.commentAttachment.length})`;
    };

    contentDiv.appendChild(attachmentPreviewBtn);
    contentDiv.appendChild(attachmentsDiv);
  }

    const commentText = document.createElement('p');
    commentText.textContent = comment.message;
    contentDiv.appendChild(commentText);

    // This reply button container is to hold the reply button and view replies button for a comment with parentId as null 
    const replyButtonsContainer = document.createElement('div');
    replyButtonsContainer.classList.add('cmt-reply-btns-container');

    // Add reply button
    const replyButton = document.createElement('span');
    replyButton.classList.add('reply-btn');
    replyButton.textContent = 'Reply';
    replyButton.onclick = (e) => {
      e.preventDefault();
      showReplyForm(comment.id); // call the showReplyForm function to display the reply form, along with the submit and cancel buttons
    };
    replyButtonsContainer.appendChild(replyButton);
    // Add button container to content div, to ensure that the reply and view replies buttons are displayed below the comment message
    contentDiv.appendChild(replyButtonsContainer);

    // Add reply input container to content div
    const replyInputContainer = document.createElement('div');
    replyInputContainer.classList.add('reply-input-container');
    replyInputContainer.id = `reply-input-${comment.id}`;
    replyInputContainer.style.display = 'none';
    contentDiv.appendChild(replyInputContainer);

    commentDiv.appendChild(contentDiv);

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

    // Check if parent comment has replies. If yes, display the view replies button 
    if (comment.replies && comment.replies.length > 0) {
      // Add view replies button to the replyButtonsContainer
      const viewRepliesBtn = document.createElement('span');
      viewRepliesBtn.classList.add('reply-btn', 'view-replies');
      viewRepliesBtn.textContent = `View Replies (${comment.replies.length})`; // Display the number of replies for a comment beside the view replies button
      replyButtonsContainer.appendChild(viewRepliesBtn);

      // Create a replies container and keep it hidden initially
      const repliesContainer = document.createElement('div');
      repliesContainer.classList.add('replies-container');
      repliesContainer.style.display = 'none'; // hides the replies to a parent comment

      // Add toggle functionality for view replies button
      viewRepliesBtn.onclick = () => {
        // if user clicks on the view replies button, show the replies container and change the button text to hide replies, from view replies
        if (repliesContainer.style.display === 'none') {
          repliesContainer.style.display = 'block';
          viewRepliesBtn.textContent = `Hide Replies (${comment.replies.length})`;
        } else {
          // if user clicks on the hide replies button, hide the replies container and change the button text to view replies, from hide replies
          repliesContainer.style.display = 'none';
          viewRepliesBtn.textContent = `View Replies (${comment.replies.length})`;
        }
      };

      // Loop through the replies for a parent comment and display them
      for (const reply of comment.replies) {
        const replyDiv = document.createElement('div');
        replyDiv.classList.add('reply-comment');

        // create a header for the reply, to store the name of the replier and the time, he/she replied
        const replyHeader = document.createElement('div');
        replyHeader.classList.add('comment-header');

        // replier name
        const replierName = document.createElement('span');
        replierName.classList.add('commenter-name');
        replierName.textContent = reply.person.name;

        // reply timestamp
        const replyTimestamp = document.createElement('span');
        replyTimestamp.classList.add('comment-timestamp');
        replyTimestamp.textContent = new Date(reply.createdAt).toLocaleString();

        // reply content
        const replyContent = document.createElement('div');
        replyContent.classList.add('comment-content');
        replyContent.textContent = reply.message;

        // append replier name and timestamp to the reply header
        replyHeader.append(replierName, replyTimestamp);
        // append the reply header and content to the reply div
        replyDiv.append(replyHeader, replyContent);
        // add each reply to the replies container
        repliesContainer.appendChild(replyDiv);
      }

      // Add the container with the replies to the comment div
      commentDiv.appendChild(repliesContainer);
    }

    commentDiv.appendChild(actionsDiv);

    commentsList.appendChild(commentDiv);
  }
  
  function showLargeImage(url, fileName) {
  const overlay = document.createElement('div');
  overlay.classList.add('image-overlay');
  
  overlay.innerHTML = `
    <div class="large-image-container">
      <div class="image-header">
        <span class="image-filename">${fileName}</span>
        <span class="close-overlay">&times;</span>
      </div>
      <img src="${url}" alt="${fileName}">
    </div>
  `;
  
  overlay.onclick = (e) => {
    if (e.target === overlay || e.target.classList.contains('close-overlay')) {
      overlay.remove();
    }
  };
  
  document.body.appendChild(overlay);
}

  // Function to display the reply form with the text area for user to type the reply message in the reply input field
  function showReplyForm(parentCommentId) {
    // Get the container where the reply form will be displayed
    const container = document.getElementById(`reply-input-${parentCommentId}`);
    if (!container) return; // If the container is not found, return
    // Display the reply form
    container.style.display = 'block';
    container.innerHTML = `
    <div class="reply-form">
      <textarea class="reply-input" placeholder="Add a reply..."></textarea>
      <div class="reply-actions">
        <span class="reply-btn submit-reply">Submit</span>
        <span class="reply-btn cancel-reply">Cancel</span>
      </div>
    </div> 
  `;
    // Get the submit and cancel buttons and the reply input field
    const submitBtn = container.querySelector('.submit-reply');
    const cancelBtn = container.querySelector('.cancel-reply');
    const replyInput = container.querySelector('.reply-input');

    // when user clicks on submit button, validate the message and if its not empty, call the addReply function to add the reply to the parent comment
    submitBtn.onclick = async () => {
      const message = replyInput.value.trim();
      if (!message) return; // If the message is empty, return

      const personId = document.getElementById('anonymous').checked
        ? 21
        : localStorage.getItem('member_id');
      // Call the addReply function to add the reply to the parent comment
      await addReply(parentCommentId, message, personId);
      // Hide the reply form after the reply is added
      container.style.display = 'none';
    };

    // when user clicks on cancel button, hide the reply form
    cancelBtn.onclick = () => {
      container.style.display = 'none';
    };
  }

  // Function to add a reply to a parent comment
  async function addReply(parentCommentId, message, personId) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login.html';
        return;
      }

      // Call the API to add the reply to the parent comment
      const response = await fetch(
        `${apiUrl}/comments/${parentCommentId}/reply`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            taskId: addCommentForm.dataset.taskId,
            message: message,
            personId: parseInt(personId),
          }),
        }
      );

      if (response.ok) {
        await cmtsFetchType(parseInt(addCommentForm.dataset.taskId));
      } else {
        console.error('Failed to add reply');
      }
    } catch (error) {
      console.error('Error adding reply:', error);
    }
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
  async function addComment(taskId, personId, message, files) {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        window.location.href = '/login.html';
        alert('Please login first');
        return;
      }

      const invalidFiles = files.filter(file => {
      if (file.type === 'video/mp4') {
        return file.size > 100 * 1024 * 1024; // Max 100MB for videos
      }
      return file.size > 10 * 1024 * 1024; // Max 10MB for images
    });

    if (invalidFiles.length > 0) {
      alert('File size exceeded! Images and videos must be under 10MB and 100MB respectively.');
      return;
    }

      const formData = new FormData();
      formData.append('taskId', taskId);
      formData.append('personId', personId);
      formData.append('message', message);
      formData.append('reuseExistingFiles', 'false');
      files.forEach(file => {
        formData.append('files', file);
      });

      const response = await fetch(`${apiUrl}/comments`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.status === 413) {
      alert('File size exceeded! Images and videos must be under 10MB and 100MB respectively.');
      return;
      }

      if (response.status === 409) {
        const data = await response.json();
         const reuse = confirm(
           `The following files have already been uploaded:\n${data.duplicates.map(d => d.fileName).join('\n')}\n\nDo you want to reuse the existing files?`
        );
         if (reuse) {
          const newFormData = new FormData();
          newFormData.append('taskId', taskId);
          newFormData.append('personId', personId);
          newFormData.append('message', message);
          newFormData.append('reuseExistingFiles', 'true');
          files.forEach(file => {
            newFormData.append('files', file);
          });
          
          const reuseResponse = await fetch(`${apiUrl}/comments`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: newFormData,
          });
          
          if (reuseResponse.ok) {
            const comment = await reuseResponse.json();
            await cmtsFetchType(parseInt(taskId));
          }
        }
        return;
      }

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
      alert(error.message || 'An error occured trying to add a new comment:');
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

  const attachFileBtn = document.getElementById('attachFileBtn');
  const fileUploadsInput = document.getElementById('fileUploads');

  attachFileBtn.addEventListener('click', () => {
    fileUploadsInput.click();
  });
  fileUploadsInput.addEventListener('change', (event) => {
    const files = event.target.files;
    if (files.length > 0) {
      const fileNames = Array.from(files).map(file => file.name).join(', ');
      attachFileBtn.title = `Attached files:\n${fileNames}`; // Show tooltip of the file names attached
    } else {
      attachFileBtn.title = 'Attach a file to comment.'; // Reset to default title
    }
  });

  // Close the modal if clicked outside of it
  window.onclick = (event) => {
    if (event.target == commentsModal) {
      commentsModal.style.display = 'none';
    }
  };
});
