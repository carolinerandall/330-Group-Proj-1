// Sell Submission Page

document.addEventListener('DOMContentLoaded', () => {
    if (!auth.requireCustomer()) return;
    
    document.getElementById('submission-form').addEventListener('submit', handleSubmission);
});

async function handleSubmission(e) {
    e.preventDefault();
    
    const submissionData = {
        title: document.getElementById('title').value.trim(),
        author: document.getElementById('author').value.trim(),
        isbn: document.getElementById('isbn').value.trim(),
        edition: document.getElementById('edition').value.trim(),
        condition: document.getElementById('condition').value,
        course: document.getElementById('course').value.trim() || null,
        major: document.getElementById('major').value.trim() || null,
        askingPrice: parseFloat(document.getElementById('asking-price').value)
    };
    
    // Validation
    if (!submissionData.title) {
        showAlert('Title is required', 'danger');
        return;
    }
    
    if (!submissionData.author) {
        showAlert('Author is required', 'danger');
        return;
    }
    
    if (!submissionData.isbn) {
        showAlert('ISBN is required', 'danger');
        return;
    }
    
    if (!submissionData.edition) {
        showAlert('Edition is required', 'danger');
        return;
    }
    
    if (!submissionData.condition) {
        showAlert('Condition is required', 'danger');
        return;
    }
    
    if (submissionData.askingPrice <= 0) {
        showAlert('Asking price must be greater than 0', 'danger');
        return;
    }
    
    try {
        await api.createSubmission(submissionData);
        showAlert('Submission created successfully! It will be reviewed by an admin.', 'success');
        
        // Reset form
        document.getElementById('submission-form').reset();
        
        // Redirect to dashboard after a delay
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 2000);
    } catch (error) {
        showAlert(error.message || 'Failed to create submission', 'danger');
    }
}
