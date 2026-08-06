import React, { useContext, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import RelatedDoctors from '../components/RelatedDoctors'

const Appointments = () => {

  const { docId } = useParams()
  const { doctors, currencySymbol } = useContext(AppContext)

  const [docInfo, setDocInfo] = useState(null)
  const [slots, setSlots] = useState([])
  const [selectedDay, setSelectedDay] = useState(0)
  const [selectedTime, setSelectedTime] = useState('')

  // Fetch doctor info
  useEffect(() => {
    if (doctors && docId) {
      const doctor = doctors.find(doc => doc._id === docId)
      setDocInfo(doctor)
    }
  }, [doctors, docId])

  // Generate available slots
  useEffect(() => {
    if (!docInfo) return

    const generatedSlots = []
    const today = new Date()

    for (let i = 0; i < 7; i++) {
      const dayDate = new Date(today)
      dayDate.setDate(today.getDate() + i)

      const startTime = new Date(dayDate)
      const endTime = new Date(dayDate)

      startTime.setHours(10, 0, 0, 0)
      endTime.setHours(21, 0, 0, 0)

      if (i === 0) {
        const now = new Date()

        if (now > startTime) {
          startTime.setHours(
            now.getHours() + (now.getMinutes() > 30 ? 1 : 0),
            now.getMinutes() > 30 ? 0 : 30,
            0,
            0
          )
        }
      }

      const daySlots = []

      while (startTime < endTime) {
        daySlots.push({
          time: startTime.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })
        })

        startTime.setMinutes(startTime.getMinutes() + 30)
      }

      generatedSlots.push(daySlots)
    }

    setSlots(generatedSlots)
  }, [docInfo])

  if (!docInfo) {
    return <p className="p-4">Loading...</p>
  }

  return (
    <div className="p-4">

      {/* Doctor Info */}
      <div className="flex flex-col sm:flex-row gap-6">

        <img
          className="bg-primary w-full sm:max-w-72 rounded-lg"
          src={docInfo.image}
          alt="Doctor"
        />

        <div className="flex-1 border rounded-lg p-6">

          <p className="flex items-center gap-2 text-2xl font-medium">
            {docInfo.name}
            <img
              className="w-5"
              src={assets.verified_icon}
              alt=""
            />
          </p>

          <p className="text-gray-600 mt-1">
            {docInfo.degree} - {docInfo.speciality}
          </p>

          <p className="text-gray-500 text-sm mt-3">
            {docInfo.about}
          </p>

          <p className="mt-4 font-medium">
            Appointment fee:
            <span className="text-gray-600">
              {' '}{currencySymbol}{docInfo.fees}
            </span>
          </p>

        </div>
      </div>

      {/* Booking Slots */}
      <div className="mt-8">

        <h3 className="text-lg font-medium mb-4">
          Booking Slots
        </h3>

        {/* Days */}
        <div className="flex gap-3 overflow-x-auto pb-2">

          {slots.map((_, index) => {
            const date = new Date()
            date.setDate(date.getDate() + index)

            return (
              <button
                key={index}
                onClick={() => {
                  setSelectedDay(index)
                  setSelectedTime('')
                }}
                className={`px-4 py-3 rounded-full border text-sm ${
                  selectedDay === index
                    ? 'bg-primary text-white'
                    : 'text-gray-700'
                }`}
              >
                <p className="text-xs">
                  {date.toLocaleDateString('en-US', {
                    weekday: 'short'
                  })}
                </p>

                <p className="font-medium">
                  {date.getDate()}
                </p>
              </button>
            )
          })}

        </div>

        {/* Time Slots */}
        <div className="flex gap-3 flex-wrap mt-6">

          {slots[selectedDay]?.length > 0 ? (
            slots[selectedDay].map((slot, index) => (
              <button
                key={index}
                onClick={() => setSelectedTime(slot.time)}
                className={`px-4 py-2 rounded-md border text-sm ${
                  selectedTime === slot.time
                    ? 'bg-primary text-white'
                    : 'text-gray-700'
                }`}
              >
                {slot.time}
              </button>
            ))
          ) : (
            <p className="text-gray-500">
              No slots available
            </p>
          )}

        </div>

        {/* Book Button */}
        {selectedTime && (
          <button className="mt-6 bg-primary text-white px-8 py-3 rounded-full">
            Book an Appointment
          </button>
        )}

      </div>

      {/* Related Doctors */}
      <RelatedDoctors
        docId={docId}
        speciality={docInfo.speciality}
      />

    </div>
  )
}

export default Appointments