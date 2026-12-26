use laravel::auth::{Authenticatable, RememberToken, policy};
use laravel::hash::PasswordHash;
use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::prelude::*;
use laravel::str::Uuid;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum UserRole {
    Admin,
    SuperAdmin,
}

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: Uuid,
    pub name: String,
    pub email: String,
    #[auth(password)]
    #[serde(skip)]
    pub password_hash: PasswordHash,
    #[default]
    pub role: UserRole,
    #[default]
    pub is_active: bool,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl User {
    pub fn is_super_admin(&self) -> bool {
        self.role == UserRole::SuperAdmin
    }

    pub fn is_admin(&self) -> bool {
        self.role == UserRole::Admin
    }
}

pub struct AccessPolicy;

#[policy]
impl AccessPolicy {
    pub fn view_operations(user: &User) -> bool {
        user.is_active
    }

    pub fn manage_operations(user: &User) -> bool {
        user.is_active && user.is_super_admin()
    }

    pub fn access_customers(user: &User) -> bool {
        user.is_active && user.is_super_admin()
    }

    pub fn access_settings(user: &User) -> bool {
        user.is_active && user.is_super_admin()
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            password_hash: "password",
            role: UserRole::Admin,
            is_active: true,
        })
    }

    pub fn super_admin(self) -> Self {
        self.state(|user, _| user.role(UserRole::SuperAdmin))
    }

    pub fn admin(self) -> Self {
        self.state(|user, _| user.role(UserRole::Admin))
    }

    pub fn inactive(self) -> Self {
        self.state(|user, _| user.is_active(false))
    }
}
