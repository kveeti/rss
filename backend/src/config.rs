use anyhow::Context;
use serde::Deserialize;

use crate::api::ApiConfig;

#[derive(Deserialize)]
pub struct Config {
    pub database_url: String,
    pub host: String,
    #[serde(default)]
    pub frontend_dir: Option<String>,
}

impl Config {
    pub fn new() -> Result<Self, anyhow::Error> {
        envy::from_env::<Config>().context("invalid environment variables")
    }
}

impl From<Config> for ApiConfig {
    fn from(config: Config) -> Self {
        ApiConfig {
            host: config.host,
            frontend_dir: config.frontend_dir,
        }
    }
}
