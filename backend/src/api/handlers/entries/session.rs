use axum::{
    Json,
    extract::{Path, State},
    http::StatusCode,
};

use crate::{
    api::{AppState, error::ApiError},
    db::FeedSession,
};

pub async fn get_feed_session(
    State(state): State<AppState>,
    Path(device_id): Path<String>,
) -> Result<Json<Option<FeedSession>>, ApiError> {
    Ok(Json(state.data.get_feed_session(&device_id).await?))
}

pub async fn save_feed_session(
    State(state): State<AppState>,
    Path(device_id): Path<String>,
    Json(session): Json<FeedSession>,
) -> Result<StatusCode, ApiError> {
    state.data.save_feed_session(&device_id, &session).await?;
    Ok(StatusCode::NO_CONTENT)
}
