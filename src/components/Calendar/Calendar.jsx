import React, { useState } from 'react';
import styles from '../../styles/Calendar.module.css';

const Calendar = () => {
    const [currentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const months = [
        'январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
        'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь',
    ];

    const daysOfWeek = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

    const getDaysInMonth = (date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getStartDayOfMonth = (date) => {
        return (new Date(date.getFullYear(), date.getMonth(), 1).getDay() + 6) % 7; // Пн-Вс
    };

    const handlePrevMonth = () => {
        setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1));
    };

    const handleNextMonth = () => {
        setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1));
    };

    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth(selectedDate);
        const startDay = getStartDayOfMonth(selectedDate);
        const totalSlots = Math.ceil((daysInMonth + startDay) / 7) * 7; // Всего слотов для ровных строк
        const weeks = [];
        let days = [];

        for (let i = 0; i < totalSlots; i++) {
            if (i < startDay || i >= daysInMonth + startDay) {
                // Добавляем пустые ячейки для начала и конца
                days.push(<div key={i} className={`${styles.day} ${styles.empty}`}></div>);
            } else {
                const dayNumber = i - startDay + 1;
                const isToday =
                    dayNumber === currentDate.getDate() &&
                    selectedDate.getMonth() === currentDate.getMonth() &&
                    selectedDate.getFullYear() === currentDate.getFullYear();

                days.push(
                    <div
                        key={i}
                        className={`${styles.day} ${isToday ? styles.today : ''}`}
                    >
                        {dayNumber}
                    </div>
                );
            }

            if (days.length === 7) {
                weeks.push(
                    <div key={weeks.length} className={styles.week}>
                        {days}
                    </div>
                );
                days = [];
            }
        }

        return weeks;
    };

    return (
        <div className={styles.calendar}>
            <div className={styles.header}>
                <button onClick={handlePrevMonth} className={styles.arrowButton}>
                    &lt;
                </button>
                <h2>
                    {months[selectedDate.getMonth()]} {selectedDate.getFullYear()}
                </h2>
                <button onClick={handleNextMonth} className={styles.arrowButton}>
                    &gt;
                </button>
            </div>
            <div className={styles.daysOfWeek}>
                {daysOfWeek.map((day) => (
                    <div key={day}>{day}</div>
                ))}
            </div>
            {renderCalendar()}
        </div>
    );
};

export default Calendar;