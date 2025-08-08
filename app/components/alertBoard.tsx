"use client"

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Plus, CalendarIcon, X, ArrowLeft, Bell, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { useGoogleLogin } from '@react-oauth/google';



// Types
interface Subject {
  id: string
  name: string
}

interface Alert {
  id: string
  title: string
  date: Date
  subjects: Subject[]
  createdAt: Date
}

// Alert Card Component
const AlertCard: React.FC<{ 
  alert: Alert
  onDelete: (id: string) => void 
}> = ({ alert, onDelete }) => {
  const isUpcoming = alert.date > new Date()
  const isPast = alert.date < new Date()
  
  return (
    <Card className="bg-linear-to-bl from-white to-zinc-300 to-75%"  >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between ">
          <div className="flex items-center gap-2">
            <Bell className={`h-4 w-4 ${isUpcoming ? 'text-orange-500' : 'text-gray-400'}`} />
            <CardTitle className="text-lg">{alert.title}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={isUpcoming ? 'default' : 'secondary'}>
              {isUpcoming ? 'Upcoming' : 'Past'}
            </Badge>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-destructive/10">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete Alert</AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete "{alert.title}"? This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => onDelete(alert.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
        <CardDescription>
          Alert Date: {format(alert.date, 'PPP')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Label className="text-sm font-medium">Subjects:</Label>
          <div className="flex flex-wrap gap-1">
            {alert.subjects.length > 0 ? (
              alert.subjects.map((subject) => (
                <Badge key={subject.id} variant="outline" className="text-xs">
                  {subject.name}
                </Badge>
              ))
            ) : (
              <span className="text-sm text-muted-foreground">No subjects added</span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Add Alert Form Component
const AddAlertForm: React.FC<{
  onSave: (alert: Omit<Alert, 'id' | 'createdAt'>) => void
  onCancel: () => void
}> = ({ onSave, onCancel }) => {
  const [title, setTitle] = useState('')
  const [date, setDate] = useState<Date>()
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [newSubject, setNewSubject] = useState('')

  const addSubject = () => {
    if (newSubject.trim() && !subjects.find(s => s.name.toLowerCase() === newSubject.toLowerCase())) {
      const subject: Subject = {
        id: Date.now().toString(),
        name: newSubject.trim()
      }
      setSubjects([...subjects, subject])
      setNewSubject('')
    }
  }

  const removeSubject = (id: string) => {
    setSubjects(subjects.filter(s => s.id !== id))
  }

  const handleSave = () => {
    if (title.trim() && date) {
      onSave({
        title: title.trim(),
        date,
        subjects
      })
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      addSubject()
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="sm" onClick={onCancel}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-2xl font-bold">Nueva Alerta</h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Detalles Crear Alerta</CardTitle>
          <CardDescription>
           Crea tu alerta con la fecha y los temas que incluye el examen
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title Input */}
          <div className="space-y-2">
            <Label htmlFor="title">Titulo</Label>
            <Input
              id="title"
              placeholder="Escribe el titulo de la alerta.."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Date Picker */}
          <div className="space-y-2">
            <Label>Fecha del parcial</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : 'Selecciona fecha'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Subjects */}
          <div className="space-y-3">
            <Label>Temas del Parcial</Label>
            
            {/* Add Subject Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Añade los temas.."
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <Button onClick={addSubject} size="sm">
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {/* Subject List */}
            {subjects.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {subjects.map((subject) => (
                  <Badge key={subject.id} variant="secondary" className="flex items-center gap-1">
                    {subject.name}
                    <button
                      onClick={() => removeSubject(subject.id)}
                      className="ml-1 hover:bg-destructive/20 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button 
              onClick={handleSave} 
              disabled={!title.trim() || !date}
              className="flex-1"
            >
              Crear Alerta
            </Button>
            <Button variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}


// Main Component
export default function AlertBoard() {
  const [alerts, setAlerts] = useState<Alert[]>([])
  const [showAddForm, setShowAddForm] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

const login = useGoogleLogin({
onSuccess: tokenResponse => {
      // Aquí recibes la respuesta de Google, que incluye el token de acceso.
    console.log(tokenResponse);
const accessToken = tokenResponse.access_token;
      // Ahora puedes usar este accessToken para llamar a la API.
},
onError: () => {
    console.log('Fallo al iniciar sesión');
},
    scope: 'https://www.googleapis.com/auth/calendar.events'
  });

  // Load alerts from localStorage on component mount
  useEffect(() => {
    try {
      const savedAlerts = localStorage.getItem('alertBoardData')
      if (savedAlerts) {
        const parsedAlerts = JSON.parse(savedAlerts).map((alert: any) => ({
          ...alert,
          date: new Date(alert.date),
          createdAt: new Date(alert.createdAt)
        }))
        setAlerts(parsedAlerts)
      } else {
        // Set default alerts if no saved data exists
        const defaultAlerts: Alert[] = [
          {
            id: '1',
            title: 'Project Deadline',
            date: new Date(2024, 11, 15),
            subjects: [
              { id: '1', name: 'Development' },
              { id: '2', name: 'Testing' }
            ],
            createdAt: new Date()
          },
          {
            id: '2',
            title: 'Team Meeting',
            date: new Date(2024, 10, 28),
            subjects: [
              { id: '3', name: 'Planning' },
              { id: '4', name: 'Review' }
            ],
            createdAt: new Date()
          }
        ]
        setAlerts(defaultAlerts)
      }
    } catch (error) {
      console.error('Error loading alerts from localStorage:', error)
      // Fallback to empty array if there's an error
      setAlerts([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Save alerts to localStorage whenever alerts change
  useEffect(() => {
    if (!isLoading) {
      try {
        localStorage.setItem('alertBoardData', JSON.stringify(alerts))
      } catch (error) {
        console.error('Error saving alerts to localStorage:', error)
      }
    }
  }, [alerts, isLoading])

  const handleAddAlert = (newAlert: Omit<Alert, 'id' | 'createdAt'>) => {
    const alert: Alert = {
      ...newAlert,
      id: Date.now().toString(),
      createdAt: new Date()
    }
    setAlerts([alert, ...alerts])
    setShowAddForm(false)
  }

  const handleDeleteAlert = (id: string) => {
    setAlerts(alerts.filter(alert => alert.id !== id))
  }

  // Show loading state while data is being loaded
  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading alerts...</p>
          </div>
        </div>
      </div>
    )
  }

  if (showAddForm) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <AddAlertForm
          onSave={handleAddAlert}
          onCancel={() => setShowAddForm(false)}
        />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">Tabla de Alertas Semestre 2025 II</h1>
          <p className="text-muted-foreground mt-1">
           Tabla para administrar alertas para los parciales
          </p>
        </div>
        <Button onClick={() => setShowAddForm(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Crear Alerta
        </Button>
        <Button onClick={() => login()}>
          Sincronizar Google Calendar
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {alerts.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Bell className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No alerts yet</h3>
            <p className="text-muted-foreground mb-4">
              Create your first alert to get started
            </p>
            <Button onClick={() => setShowAddForm(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Alert
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {alerts.map((alert) => (
            <AlertCard 
              key={alert.id} 
              alert={alert} 
              onDelete={handleDeleteAlert}
            />
          ))}
        </div>
      )}
    </div>
  )
}
