use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

#[model]
pub struct Branch {
    pub id: Uuid,
    pub name: String,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Branch)]
pub struct BranchFactory;

impl BranchFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Branch> {
        create!(Branch {
            name: fake.unique().company(),
            is_active: true,
        })
    }

    pub fn inactive(self) -> Self {
        self.state(|branch, _| branch.is_active(false))
    }
}
