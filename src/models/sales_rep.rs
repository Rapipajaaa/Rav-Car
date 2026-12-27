use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::Timestamp;

#[model]
pub struct SalesRep {
    pub id: Uuid,
    pub name: String,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(SalesRep)]
pub struct SalesRepFactory;

impl SalesRepFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<SalesRep> {
        create!(SalesRep {
            name: format!("{} (Sales)", fake.first_name()),
            is_active: true,
        })
    }

    pub fn inactive(self) -> Self {
        self.state(|rep, _| rep.is_active(false))
    }
}
