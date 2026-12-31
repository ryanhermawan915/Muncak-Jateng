
from flask import Blueprint, jsonify, request

from services.schedule_service import (
    ScheduleError,
    get_all_schedules,
    get_schedule_by_id,
    get_schedules_by_trail,
    create_schedule,
    update_schedule,
    delete_schedule
)

from utils.auth_utils import admin_required


schedule_bp = Blueprint("schedules", __name__)


def handle_schedule_error(error):
    return jsonify({
        "success": False,
        "message": error.message
    }), error.status_code


# GET: Menampilkan seluruh jadwal pendakian (Publik)
@schedule_bp.route("/api/schedules", methods=["GET"])
def get_schedules():
    try:
        schedules = get_all_schedules()

        return jsonify({
            "success": True,
            "data": schedules
        })

    except ScheduleError as error:
        return handle_schedule_error(error)


# GET: Menampilkan detail jadwal berdasarkan ID (Publik)
@schedule_bp.route("/api/schedules/<int:schedule_id>", methods=["GET"])
def get_schedule(schedule_id):
    try:
        schedule = get_schedule_by_id(schedule_id)

        return jsonify({
            "success": True,
            "data": schedule
        })

    except ScheduleError as error:
        return handle_schedule_error(error)


# GET: Menampilkan jadwal berdasarkan ID jalur (Publik)
@schedule_bp.route(
    "/api/schedules/trail/<int:trail_id>",
    methods=["GET"]
)
def get_schedules_by_trail_route(trail_id):
    try:
        schedules = get_schedules_by_trail(trail_id)

        return jsonify({
            "success": True,
            "data": schedules
        })

    except ScheduleError as error:
        return handle_schedule_error(error)


# POST: Menambahkan jadwal pendakian (Khusus Admin)
@schedule_bp.route("/api/schedules", methods=["POST"])
@admin_required
def add_schedule():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data JSON tidak valid"
        }), 400

    try:
        schedule = create_schedule(data)

        return jsonify({
            "success": True,
            "message": "Jadwal pendakian berhasil ditambahkan",
            "data": schedule
        }), 201

    except ScheduleError as error:
        return handle_schedule_error(error)


# PUT: Memperbarui jadwal pendakian (Khusus Admin)
@schedule_bp.route(
    "/api/schedules/<int:schedule_id>",
    methods=["PUT"]
)
@admin_required
def edit_schedule(schedule_id):
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "success": False,
            "message": "Data JSON tidak valid"
        }), 400

    try:
        schedule = update_schedule(schedule_id, data)

        return jsonify({
            "success": True,
            "message": "Jadwal pendakian berhasil diperbarui",
            "data": schedule
        })

    except ScheduleError as error:
        return handle_schedule_error(error)


# DELETE: Menghapus jadwal pendakian (Khusus Admin)
@schedule_bp.route(
    "/api/schedules/<int:schedule_id>",
    methods=["DELETE"]
)
@admin_required
def remove_schedule(schedule_id):
    try:
        delete_schedule(schedule_id)

        return jsonify({
            "success": True,
            "message": "Jadwal pendakian berhasil dihapus"
        })

    except ScheduleError as error:
        return handle_schedule_error(error)
