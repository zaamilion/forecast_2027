import vovaAchievement1 from '../shared/vova/achievment_1.png';
import vovaAchievement2 from '../shared/vova/achievment_2.png';
import vovaAchievement3 from '../shared/vova/achievment_3.png';
import type { Scenario } from '../scenarios/types';
import makeevAchievement1 from '../shared/makeev/makeev_achievment_1.png';
import makeevAchievement2 from '../shared/makeev/makeev_achievment_2.png';
import makeevAchievement3 from '../shared/makeev/makeev_achievment_3.png';
import mishaMoscow from '../shared/misha/achievment_moscow.webp';
import mishaAccordion from '../shared/misha/achievment_accordion.webp';
import mishaTiger from '../shared/misha/achievment_tiger.webp';

export const scenarios: Scenario[] = [
  {
    id: 'artem', name: 'Артём', theme: 'retro', title: 'Физмат пережили. Дальше — больше.',
    subtitle: 'Макеев Артём / одноклассник 80-го уровня', analysis: [],
    greeting: 'С Новым годом! Пусть впереди будет больше свободы, хороших людей и задач, которые хочется решать.',
    achievements: [
      { title: 'Беглец', description: '50 % пропусков и элегантный побег из МИЭМ ВШЭ', image: makeevAchievement1 },
      { title: 'Шизмат', description: 'Посетил урок Любови Алексеевны и ~~не~~ сошел с ума', image: makeevAchievement2 },
      { title: 'Милфхантер', description: 'Сам знаешь', image: makeevAchievement3 },
    ], interactive: { type: 'runner', title: 'Убеги от Сансаныча' },
  },
  {
    id: 'sanya', name: 'Саня', theme: 'city', title: 'Твой маршрут уже начался',
    subtitle: 'Следующая станция: Петербург',
    analysis: ['Обнаружена смена привычного окружения.', 'География прогноза смещается на северо-запад.', 'Найдено совпадение: Санкт-Петербург. СПбГУ.', 'Дополнительный источник устойчивости: хороший пуэр.'],
    greeting: 'Сань, никакой сервис не будет так внимательно следить за твоим пуэром. Это мой новогодний подарок тебе.',
    achievements: [
      { title: 'Новая точка на карте', description: 'Переезд в Петербург — начало самостоятельного маршрута.' },
      { title: 'Зачислен', description: 'СПбГУ. Новый большой этап уже начался.' },
      { title: 'Чайная опора', description: 'В любом маршруте есть место для хорошего пуэра.' },
    ], interactive: { type: 'route', title: 'Собери маршрут' },
  },
  {
    id: 'nastya', name: 'Настя', theme: 'warm', title: 'Ты — больше, чем один важный год',
    subtitle: 'Год, который не помещается в статистику',
    analysis: ['Часть важных изменений не отображается в статистике.', 'Обнаружена новая роль.', 'Название роли: мама.', 'Но за этим словом нельзя потерять саму Настю.'],
    greeting: 'Насть, это не прогноз. Просто я хотел сделать для тебя что-то личное.',
    achievements: [{ title: 'Первый год мамой', description: 'Большая новая часть жизни. И место для собственных желаний.' }],
    interactive: { type: 'gift-cards', title: 'Открыть немного хорошего' },
  },
  {
    id: 'tamo', name: 'Тамо', theme: 'rose', title: 'Место, где всё немного про тебя',
    subtitle: 'Прогноз, который стал тёплым',
    analysis: ['Главная тема года: люди, рядом с которыми можно быть собой.', 'Обнаружены маленькие желания большой важности.', 'Один из запросов почему-то связан с носками.', 'Уточнение: с отдельным местом для каждого пальца.'],
    greeting: 'Тамо, кажется, я уже плохо притворяюсь нейросетью. Я собрал здесь немного того, что люблю в тебе, в нас и в наших обычных днях.',
    achievements: [{ title: 'Маленькие желания имеют значение', description: 'Иногда внимание живёт в самых небольших деталях.' }],
    interactive: { type: 'room', title: 'Зажги наш маленький мир' },
  },
  {
    id: 'misha', name: 'Миша', theme: 'retro', title: 'Гнесинский уровень', subtitle: 'До следующего уровня',
    analysis: ['Обнаружена высокая концентрация музыкальных навыков.', 'Основной инструмент содержит меха.', 'Найдено важное событие: поступление в Гнесинку.', 'Дополнительная среда восстановления: деревня и родня.'],
    greeting: 'Миш, поступление — уже большой пройденный уровень. Пусть дальше будет музыка, которая тебя увлекает, люди, с которыми хорошо, и время возвращаться туда, где можно выдохнуть. Пусть в 2027 будет больше крутых выступлений и хороших возможностей. С Новым годом!',
    achievements: [
      { title: 'Москвич', description: 'Больше на заМКАДыш!', image: mishaMoscow },
      { title: 'Баянисто', description: 'Гнесинисто поступисто!', image: mishaAccordion },
      { title: 'Тигр', description: 'Миша ты просто тигр, лев и крассавчик', image: mishaTiger },
    ],
    interactive: { type: 'catch-eggs', title: 'Ну, Миша, погоди!' },
  },
  {
    id: 'vova', name: 'Вова', theme: 'wood', title: 'VladimirLSDK', subtitle: 'Есть что играть. Есть к кому возвращаться.',
    analysis: ['В прогнозе обнаружено изменение личной жизни.', 'Музыкальный профиль: струнный.', 'Количество струн подозрительно небольшое.', 'Найден новый статус: VladimirLSDK.'],
    greeting: 'Вов, такой прогноз сама нейросеть уже не написала бы. Это мой новогодний подарок тебе.',
    achievements: [
      { title: 'Гнесинский волк 2', description: 'Не отчислился!', image: vovaAchievement1 },
      { title: '~~Не~~инцел', description: 'надеюсь ты ещё в клубе', image: vovaAchievement2 },
      { title: 'Тайно дернул', description: 'и больше нет шторок', image: vovaAchievement3 },
    ],
    interactive: { type: 'tierlist', title: 'Всё на своих местах' },
  },
  {
    id: 'vlad', name: 'Влад', theme: 'blueprint', title: 'Экспертиза будущего', subtitle: 'Проект рассекречен',
    analysis: ['Прогноз требует проверки несущих конструкций.', 'Обнаружен архитектурный профиль.', 'Найдены связи: Беларусь → МАРХИ.', 'Стоическая реакция на этот анализ пока не получена.'],
    greeting: 'Влад, это не экспертиза будущего. Это мой новогодний подарок тебе.',
    achievements: [{ title: 'МАРХИ: начало проекта', description: 'Поступление и движение вперёд.' }, { title: 'Стоик в процессе', description: 'Спокойствие тоже бывает частью большого плана.' }],
    interactive: { type: 'find-difference', title: 'Найди проектную ошибку' },
  },
  {
    id: 'milana', name: 'Милана', theme: 'energy', title: 'Запас прочности', subtitle: 'Трек с твоей энергией',
    analysis: ['Обнаружена совместная физическая активность.', 'Напарница: совпадение найдено.', 'Имя напарницы: Таня.', 'Найдена странная связь между тренировками, бургерами и архитектурой.'],
    greeting: 'Милан, это не статистика. Это мой новогодний подарок тебе.',
    achievements: [{ title: 'Фитнес-дуэт', description: 'Тренировки с Таней.' }, { title: 'Балтиец', description: 'Твой момент в общей истории компании.' }],
    interactive: { type: 'find-difference', title: 'Проверка на внимательность' },
  },
  {
    id: 'tanya', name: 'Таня', theme: 'pixel', title: 'Подарок с побочными эффектами', subtitle: 'Сохранение перед новым уровнем',
    analysis: ['Обнаружено необычное сочетание навыков.', 'Музыка. Архитектура. Физическая активность.', 'Найдены совпадения: МАРХИ. Беларусь.', 'Найден источник непредсказуемых подарков.'],
    greeting: 'Тань, теперь моя очередь дарить что-то странное. С Новым годом. Это твоя персональная страница.',
    achievements: [{ title: 'Маэстро клавиш', description: 'Фортепиано — одна из твоих историй.' }, { title: 'Фитнес-дуэт', description: 'Совместные тренировки с Миланой.' }, { title: 'МАРХИ: уровень открыт', description: 'Новые идеи и новые проекты.' }],
    interactive: { type: 'inventory', title: 'Инвентарь Тани' },
  },
];

