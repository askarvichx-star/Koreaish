import asyncio
from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    Message,
    CallbackQuery,
    ReplyKeyboardMarkup,
    KeyboardButton,
    InlineKeyboardMarkup,
    InlineKeyboardButton,
    WebAppInfo,
)

BOT_TOKEN = "BOT_TOKENINGIZNI_SHU_YERGA_QOYING"
WEBAPP_URL = "https://askarvichx-star.github.io/Koreaish/app.html"
ADMIN_USERNAME = "@Korea_avtoo_bot"
CONTACT_PHONE = "+82 10-4101-3301"

user_lang: dict[int, str] = {}

TEXTS = {
    "uz": {
        "choose_lang": "Tilni tanlang / Выберите язык:",
        "lang_set": "✅ Til tanlandi: O‘zbekcha",
        "menu": "👋 Assalomu alaykum! **Koreaish** botiga xush kelibsiz.\nKerakli bo‘limni tanlang:",
        "btn_app": "💼 Ish e'lonlarini ochish",
        "btn_contact": "📞 Aloqa",
        "btn_lang": "🌐 Til / Язык",
        "contact": "📞 **Aloqa:**\n• Bot: {bot}\n• Telefon: {phone}",
    },
    "ru": {
        "choose_lang": "Tilni tanlang / Выберите язык:",
        "lang_set": "✅ Язык выбран: Русский",
        "menu": "👋 Здравствуйте! Добро пожаловать в бот **Koreaish**.\nВыберите нужный раздел:",
        "btn_app": "💼 Открыть вакансии",
        "btn_contact": "📞 Контакты",
        "btn_lang": "🌐 Til / Язык",
        "contact": "📞 **Контакты:**\n• Бот: {bot}\n• Телефон: {phone}",
    },
}


def get_lang(user_id: int) -> str:
    return user_lang.get(user_id, "uz")


def lang_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(text="🇺🇿 O'zbekcha", callback_data="lang:uz"),
                InlineKeyboardButton(text="🇷🇺 Русский", callback_data="lang:ru"),
            ]
        ]
    )


def main_keyboard(lang: str) -> ReplyKeyboardMarkup:
    t = TEXTS[lang]
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text=t["btn_app"], web_app=WebAppInfo(url=WEBAPP_URL))],
            [KeyboardButton(text=t["btn_contact"]), KeyboardButton(text=t["btn_lang"])],
        ],
        resize_keyboard=True,
    )


dp = Dispatcher()


@dp.message(CommandStart())
async def cmd_start(message: Message):
    await message.answer(TEXTS["uz"]["choose_lang"], reply_markup=lang_keyboard())


@dp.callback_query(F.data.startswith("lang:"))
async def on_lang_select(callback: CallbackQuery):
    lang = callback.data.split(":", 1)[1]
    if lang not in ("uz", "ru"):
        lang = "uz"
    user_lang[callback.from_user.id] = lang
    t = TEXTS[lang]
    await callback.message.answer(t["lang_set"], reply_markup=main_keyboard(lang))
    await callback.message.answer(t["menu"], reply_markup=main_keyboard(lang))
    await callback.answer()


@dp.message(F.text.in_([TEXTS["uz"]["btn_contact"], TEXTS["ru"]["btn_contact"]]))
async def on_contact(message: Message):
    lang = get_lang(message.from_user.id)
    await message.answer(
        TEXTS[lang]["contact"].format(bot=ADMIN_USERNAME, phone=CONTACT_PHONE)
    )


@dp.message(F.text.in_([TEXTS["uz"]["btn_lang"], TEXTS["ru"]["btn_lang"], "/lang"]))
async def on_lang_menu(message: Message):
    await message.answer(TEXTS[get_lang(message.from_user.id)]["choose_lang"], reply_markup=lang_keyboard())


async def main():
    bot = Bot(token=BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
