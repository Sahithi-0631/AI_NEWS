class UploadedReport {
  constructor({ id, user_id, file_name, file_url, file_size_bytes, mime_type, status, extracted_text, created_at }) {
    this.id = id;
    this.user_id = user_id;
    this.file_name = file_name;
    this.file_url = file_url;
    this.file_size_bytes = parseInt(file_size_bytes || 0);
    this.mime_type = mime_type;
    this.status = status || 'pending'; // 'pending', 'processing', 'completed', 'failed'
    this.extracted_text = extracted_text || '';
    this.created_at = created_at;
  }
}

module.exports = { UploadedReport };
