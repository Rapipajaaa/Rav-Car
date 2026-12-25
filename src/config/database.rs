use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    database
        .add_connection(
            "postgres",
            ConnectionConfig::new("postgres://postgres@127.0.0.1/laravel"),
        )
        .apply_env(env);

    if let Some(direct_url) = env.get::<String>("DIRECT_DATABASE_URL").filter(|url| !url.is_empty()) {
        database.add_connection("direct", ConnectionConfig::new(direct_url));
    }

    database
}
