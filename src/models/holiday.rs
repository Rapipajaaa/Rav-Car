use laravel::model::{Faker, IntoCreate, create, factory, model};
use laravel::str::Uuid;
use laravel::time::{Timestamp, civil::Date};

#[model]
pub struct Holiday {
    pub id: Uuid,
    pub holiday_date: Date,
    pub name: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[factory(Holiday)]
pub struct HolidayFactory;

impl HolidayFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<Holiday> {
        create!(Holiday {
            holiday_date: fake.date_between(
                "2026-01-01".parse::<Date>().unwrap(),
                "2027-12-31".parse::<Date>().unwrap(),
            ),
            name: fake.words(2),
        })
    }
}
