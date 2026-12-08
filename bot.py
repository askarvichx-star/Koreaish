import asyncio
import random
from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    Message,
    CallbackQuery,
    ReplyKeyboardMarkup,
    KeyboardButton,
    InlineKeyboardMarkup,
    InlineKeyboardButton,
)

BOT_TOKEN = "BOT_TOKENINGIZNI_SHU_YERGA_QOYING"
ADMIN_USERNAME = "@Korea_avtoo_bot"
CONTACT_PHONE = "+82 10-4101-3301"

user_lang: dict[int, str] = {}
match_sessions: dict[int, dict] = {}

MATCH_ITEMS = [
    {
        "id": "match_1",
        "uz": "🚗 Avto eksport va auksion (Koreya -> MDH / BAA / Yevropa)",
        "ru": "🚗 Автоэкспорт и аукционы (Корея -> СНГ / ОАЭ / Европа)",
        "detail_uz": "Tanlangan yo‘nalish: Avto eksport va auksion.\nTo‘liq ma’lumot va hisob-kitob uchun bog‘laning.",
        "detail_ru": "Выбрано: Автоэкспорт и аукционы.\nСвяжитесь для расчета и подробностей.",
    },
    {
        "id": "match_2",
        "uz": "💼 Ish e'lonlari (Koreaish bo‘limi)",
        "ru": "💼 Вакансии (Раздел Koreaish)",
        "detail_uz": "Tanlangan yo‘nalish: Koreyadagi ish e'lonlari.\nBarcha yangi e’lonlar va aloqa kanali tayyor.",
        "detail_ru": "Выбрано: Вакансии в Корее.\nАктуальные объявления и связь доступны.",
    },
    {
        "id": "match_3",
        "uz": "🔧 Ehtiyot qismlar va texnika (OEM / Uskunalar)",
        "ru": "🔧 Запчасти и техника (OEM / Оборудование)",
        "detail_uz": "Tanlangan yo‘nalish: Ehtiyot qismlar va texnika.\nBuyurtma va narx bo‘yicha murojaat qiling.",
        "detail_ru": "Выбрано: Запчасти и техника.\nОбратитесь для уточнения наличия и цены.",
    },
    {
        "id": "match_4",
        "uz": "⭐ VIP reklama o‘rni (2.5s banner / Asosiy sahifa)",
        "ru": "⭐ VIP место рекламы (2.5s баннер / Главная)",
        "detail_uz": "Tanlangan yo‘nalish: VIP reklama.\nJoylashtirish muddati va shartlari bo‘yicha yozing.",
        "detail_ru": "Выбрано: VIP реклама.\nНапишите по срокам и условиям размещения.",
    },
]

TEXTS = {
    "uz": {
        "choose_lang": "Tilni tanlang / Выберите язык:",
        "lang_set": "✅ Til o‘rnatildi: **O‘zbekcha**",
        "main_menu": (
            "👋 Assalomu alaykum! **Koreaish** va **@Korea_avtoo_bot** tizimiga xush kelibsiz.\n"
            "Kerakli bo‘limni tanlang:"
        ),
        "btn_match": "🎯 Birga-bir (Match)",
        "btn_jobs": "💼 Ish e'lonlari",
        "btn_auto": "🚗 Avto / Eksport",
        "btn_vip": "⭐ VIP Reklama",
        "btn_contact": "📞 Aloqa",
        "btn_lang": "🌐 Til / Язык",
        "match_start": (
            "🎯 **Birga-bir (Match) rejimi**\n\n"
            "Sizning tanlovingiz va bot/tizim javobi **1:1 (birga-bir)** solishtiriladi.\n"
            "Quyidagi 4 variantdan bittasini bosing:"
        ),
        "match_result": (
            "🎯 **Birga-bir (Match) natijasi**\n\n"
            "• Siz tanladingiz: {user_choice}\n"
            "• Mos kelgan javob: {bot_choice}\n"
            "• Holat: **{status}**\n\n"
            "{detail}"
        ),
        "match_exact": "100% BIRGA-BIR MOS KELDI ✅",
        "match_pair": "JUFTLIK TANLANDI 🔄",
        "btn_again": "🔁 Yana sinash",
        "jobs_info": (
            "💼 **Ish e'lonlari (`jobs`)**\n\n"
            "Koreyadagi dolzarb ish o‘rinlari va e’lonlar bazasi bo‘yicha batafsil ma’lumot "
            "hamda murojaat uchun bog‘lanishingiz mumkin."
        ),
        "auto_info": (
            "🚗 **Avto savdo, auksion va eksport**\n\n"
            "Koreya auksionlari, avtomobillar, ehtiyot qismlar va eksport yo‘nalishlari bo‘yicha "
            "to‘g‘ridan-to‘g‘ri bog‘laning."
        ),
        "vip_info": (
            "⭐ **VIP Reklama**\n\n"
            "Kirish sahifasi va ilova ochilishida birinchi bo‘lib ko‘rinadigan VIP reklama o‘rinlari "
            "uchun murojaat qiling."
        ),
        "contact_info": (
            "📞 **Aloqa ma’lumotlari**\n\n"
            "• Bot: {bot}\n"
            "• Telefon: {phone}"
        ),
    },
    "ru": {
        "choose_lang": "Tilni tanlang / Выберите язык:",
        "lang_set": "✅ Язык выбран: **Русский**",
        "main_menu": (
            "👋 Здравствуйте! Добро пожаловать в систему **Koreaish** и **@Korea_avtoo_bot**.\n"
            "Выберите нужный раздел:"
        ),
        "btn_match": "🎯 Один-в-один (Match)",
        "btn_jobs": "💼 Вакансии",
        "btn_auto": "🚗 Авто / Экспорт",
        "btn_vip": "⭐ VIP Реклама",
        "btn_contact": "📞 Контакты",
        "btn_lang": "🌐 Til / Язык",
        "match_start": (
            "🎯 **Режим Один-в-один (Match)**\n\n"
            "Ваш выбор и ответ системы сверяются **1:1 (один-в-один)**.\n"
            "Нажмите на один из 4 вариантов ниже:"
        ),
        "match_result": (
            "🎯 **Результат Один-в-один (Match)**\n\n"
            "• Ваш выбор: {user_choice}\n"
            "• Ответ системы: {bot_choice}\n"
            "• Статус: **{status}**\n\n"
            "{detail}"
        ),
        "match_exact": "100% СОВПАДЕНИЕ ОДИН-В-ОДИН ✅",
        "match_pair": "ПАРА ВЫБРАНА 🔄",
        "btn_again": "🔁 Повторить",
        "jobs_info": (
            "💼 **Вакансии (`jobs`)**\n\n"
            "Актуальные предложения работы в Корее и информация по базе объявлений — "
            "свяжитесь для уточнения деталей."
        ),
        "auto_info": (
            "🚗 **Авто, аукционы и экспорт**\n\n"
            "Автомобили с аукционов Кореи, запчасти и экспортные направления — "
            "свяжитесь напрямую для консультации."
        ),
        "vip_info": (
            "⭐ **VIP Реклама**\n\n"
            "По вопросам размещения VIP-рекламы на главной странице и при запуске приложения "
            "свяжитесь с нами."
        ),
        "contact_info": (
            "📞 **Контакты**\n\n"
            "• Бот: {bot}\n"
            "• Телефон: {phone}"
        ),
    },
}


def get_lang(user_id: int) -> str:
    return user_lang.get(user_id, "uz")


def lang_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(text="🇺🇿 O'zbekcha", callback_data="set_lang:uz"),
                InlineKeyboardButton(text="🇷🇺 Русский", callback_data="set_lang:ru"),
            ]
        ]
    )


def main_menu_keyboard(lang: str) -> ReplyKeyboardMarkup:
    t = TEXTS[lang]
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text=t["btn_match"]), KeyboardButton(text=t["btn_jobs"])],
            [KeyboardButton(text=t["btn_auto"]), KeyboardButton(text=t["btn_vip"])],
            [KeyboardButton(text=t["btn_contact"]), KeyboardButton(text=t["btn_lang"])],
        ],
        resize_keyboard=True,
    )


def match_keyboard(lang: str) -> InlineKeyboardMarkup:
    rows = []
    for item in MATCH_ITEMS:
        rows.append(
            [InlineKeyboardButton(text=item[lang], callback_data=f"pick:{item['id']}")]
        )
    return InlineKeyboardMarkup(inline_keyboard=rows)


def match_again_keyboard(lang: str) -> InlineKeyboardMarkup:
    t = TEXTS[lang]
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(text=t["btn_again"], callback_data="match_restart")]
        ]
    )


dp = Dispatcher()


@dp.message(CommandStart())
async def cmd_start(message: Message):
    await message.answer(TEXTS["uz"]["choose_lang"], reply_markup=lang_keyboard())


@dp.callback_query(F.data.startswith("set_lang:"))
async def on_set_lang(callback: CallbackQuery):
    lang = callback.data.split(":", 1)[1]
    if lang not in ("uz", "ru"):
        lang = "uz"
    user_lang[callback.from_user.id] = lang
    t = TEXTS[lang]
    await callback.message.answer(t["lang_set"], reply_markup=main_menu_keyboard(lang))
    await callback.message.answer(t["main_menu"], reply_markup=main_menu_keyboard(lang))
    await callback.answer()


@dp.message(
    F.text.in_(
        [
            TEXTS["uz"]["btn_lang"],
            TEXTS["ru"]["btn_lang"],
            "/lang",
        ]
    )
)
async def on_lang_button(message: Message):
    await message.answer(TEXTS[get_lang(message.from_user.id)]["choose_lang"], reply_markup=lang_keyboard())


@dp.message(
    F.text.in_(
        [
            TEXTS["uz"]["btn_match"],
            TEXTS["ru"]["btn_match"],
        ]
    )
)
async def on_match_menu(message: Message):
    lang = get_lang(message.from_user.id)
    t = TEXTS[lang]
    match_sessions[message.from_user.id] = {"started": True}
    await message.answer(t["match_start"], reply_markup=match_keyboard(lang))


@dp.callback_query(F.data == "match_restart")
async def on_match_restart(callback: CallbackQuery):
    lang = get_lang(callback.from_user.id)
    t = TEXTS[lang]
    await callback.message.edit_text(t["match_start"], reply_markup=match_keyboard(lang))
    await callback.answer()


@dp.callback_query(F.data.startswith("pick:"))
async def on_match_pick(callback: CallbackQuery):
    lang = get_lang(callback.from_user.id)
    t = TEXTS[lang]
    picked_id = callback.data.split(":", 1)[1]

    user_item = next((x for x in MATCH_ITEMS if x["id"] == picked_id), MATCH_ITEMS[0])
    bot_item = random.choice(MATCH_ITEMS)
    is_exact = user_item["id"] == bot_item["id"]

    status = t["match_exact"] if is_exact else t["match_pair"]
    detail = user_item["detail_uz"] if lang == "uz" else user_item["detail_ru"]

    text = t["match_result"].format(
        user_choice=user_item[lang],
        bot_choice=bot_item[lang],
        status=status,
        detail=detail,
    )
    await callback.message.edit_text(text, reply_markup=match_again_keyboard(lang))
    await callback.answer()


@dp.message(F.text.in_([TEXTS["uz"]["btn_jobs"], TEXTS["ru"]["btn_jobs"]]))
async def on_jobs(message: Message):
    lang = get_lang(message.from_user.id)
    await message.answer(TEXTS[lang]["jobs_info"])


@dp.message(F.text.in_([TEXTS["uz"]["btn_auto"], TEXTS["ru"]["btn_auto"]]))
async def on_auto(message: Message):
    lang = get_lang(message.from_user.id)
    await message.answer(TEXTS[lang]["auto_info"])


@dp.message(F.text.in_([TEXTS["uz"]["btn_vip"], TEXTS["ru"]["btn_vip"]]))
async def on_vip(message: Message):
    lang = get_lang(message.from_user.id)
    await message.answer(TEXTS[lang]["vip_info"])


@dp.message(F.text.in_([TEXTS["uz"]["btn_contact"], TEXTS["ru"]["btn_contact"]]))
async def on_contact(message: Message):
    lang = get_lang(message.from_user.id)
    await message.answer(
        TEXTS[lang]["contact_info"].format(bot=ADMIN_USERNAME, phone=CONTACT_PHONE)
    )


async def main():
    bot = Bot(token=BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
