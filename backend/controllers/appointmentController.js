import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// POST /api/appointments
export const createAppointment = async (req, res) => {
  try {
    const {
      facilityId,
      facilityName,
      doctorName,
      patientName,
      phone,
      email,
      date,
      time,
      reason
    } = req.body;

    // Validate required fields
    if (!facilityId || !patientName || !phone || !date || !time) {
      return res.status(400).json({ success: false, message: 'Missing required fields' });
    }

    const userId = req.user?._id || req.user?.id;
    if (!userId) {
       return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        user_id: BigInt(userId),
        facility_id: facilityId.toString(),
        facility_name: facilityName || 'Unknown Facility',
        doctor_name: doctorName || null,
        patient_name: patientName,
        phone: phone,
        email: email || '',
        appointment_date: date,
        appointment_time: time,
        reason: reason || null,
        status: 'SCHEDULED'
      }
    });

    const serializedAppointment = {
      ...appointment,
      id: appointment.id.toString(),
      user_id: appointment.user_id.toString(),
    };

    res.status(201).json({
      success: true,
      message: 'Appointment confirmed successfully',
      data: serializedAppointment
    });
  } catch (error) {
    console.error('[Appointment Controller] Error creating appointment:', error);
    res.status(500).json({ success: false, message: 'Failed to create appointment' });
  }
};

// GET /api/appointments
export const getUserAppointments = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    if (!userId) {
       return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const appointments = await prisma.appointment.findMany({
      where: {
        user_id: BigInt(userId)
      },
      orderBy: {
        created_at: 'desc'
      }
    });

    const now = new Date();

    const serialized = appointments.map(app => {
      let currentStatus = app.status;
      if (currentStatus !== 'CANCELLED') {
        const appointmentDateTime = new Date(`${app.appointment_date} ${app.appointment_time}`);
        if (appointmentDateTime < now) {
          currentStatus = 'COMPLETED';
        }
      }

      return {
        ...app,
        id: app.id.toString(),
        user_id: app.user_id.toString(),
        status: currentStatus
      };
    });

    res.status(200).json({
      success: true,
      data: serialized
    });
  } catch (error) {
    console.error('[Appointment Controller] Error fetching appointments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
};
