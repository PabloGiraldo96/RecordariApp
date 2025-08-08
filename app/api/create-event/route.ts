// app/api/create-event/route.ts
import { NextResponse } from 'next/server';
import { google } from 'googleapis';

export async function POST(request: Request) {


interface Subject {
  id: string;
  name: string;
}

const { accessToken, alertData } = await request.json();

  if (!accessToken || !alertData) {
    return NextResponse.json({ error: 'Faltan datos' }, { status: 400 });
  }

  try {
    const calendar = google.calendar({
      version: 'v3',
      auth: accessToken, // El token que obtuviste del cliente
    });

    const event = {
      summary: alertData.title,
      description: `Temas a evaluar: ${alertData.subjects.map((s: Subject) => s.name).join(', ')}`,
      start: {
        date: alertData.date,
        timeZone: 'America/Bogota', // Ajusta la zona horaria según tu ubicación
      },
      end: {
        date: alertData.date,
        timeZone: 'America/Bogota',
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 60 * 24 * 5 }, // 5 días antes
          { method: 'popup', minutes: 60 * 24 * 3}, // 3 días antes
          { method: 'popup', minutes: 60 * 24 }, // 1 día antes
        ],
      },
    };

    const response = await calendar.events.insert({
      calendarId: 'primary', // 'primary' se refiere al calendario principal del usuario
      requestBody: event,
    });

    return NextResponse.json({ message: 'Evento creado', eventId: response.data.id });
  } catch (error) {
    console.error('Error al crear el evento:', error);
    return NextResponse.json({ error: 'Error al crear el evento' }, { status: 500 });
  }
}