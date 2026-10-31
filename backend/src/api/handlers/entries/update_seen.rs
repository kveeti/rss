use axum::{Json, extract::State, http::StatusCode};

use crate::api::{AppState, error::ApiError};

#[derive(serde::Deserialize)]
pub struct MarkEntriesSeenBody {
    entry_ids: Vec<String>,
}

pub async fn mark_entries_seen(
    State(state): State<AppState>,
    Json(body): Json<MarkEntriesSeenBody>,
) -> Result<StatusCode, ApiError> {
    state.data.mark_entries_seen(&body.entry_ids).await?;
    Ok(StatusCode::NO_CONTENT)
}
