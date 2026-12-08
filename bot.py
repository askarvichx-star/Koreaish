import asyncio
from aiogram import Bot, Dispatcher, F
from aiogram.filters import CommandStart
from aiogram.types import (
    Message,
    ReplyKeyboardMarkup,
    KeyboardButton,
    WebAppInfo,
)

BOT_TOKEN = "BOT_TOKENINGIZNI_SHU_YERGA_QOYING"
WEBAPP_URL = "https://askarvichx-star.github.io/Koreaish/app.html"

dp = Dispatcher()

@dp.message(CommandStart())
async def start_cmd(message: Message):
    kb = ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="🚀 Koreaish Platformasini Ochish", web_app=WebAppInfo(url=WEBAPP_URL))],
            [KeyboardButton(text="📞 Admin bilan aloqa")]
        ],
        resize_keyboard=True
    )
    await message.answer(
        "👋 Assalomu alaykum! **Koreaish** platformasiga xush kelibsiz.\n\n"
        "E'lonlarni ko'rish, yangi avto/buyum joylash hamda kutubxona bo'limidan foydalanish uchun quyidagi tugmani bosing:",
        reply_markup=kb,
        parse_mode="Markdown"
    )

@dp.message(F.text == "📞 Admin bilan aloqa")
async def contact_cmd(message: Message):
    await message.answer("📞 Aloqa: @Korea_avtoo_bot\nTel: +82 10-4101-3301")

async def main():
    bot = Bot(token=BOT_TOKEN)
    await dp.start_polling(bot)

if __name__ == "__main__":
    asyncio.run(main())
