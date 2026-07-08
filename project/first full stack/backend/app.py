from flask import Flask, request, jsonify
from flask_pymongo import PyMongo
from flask_jwt_extended import JWTManager, create_access_token
from flask_cors import CORS
import bcrypt
from datetime import timedelta
from bson.objectid import ObjectId
from datetime import datetime
from bson.errors import InvalidId
import os
from flask import send_file

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for all routes
from flask_cors import CORS

CORS(app,
     origins="*",
     supports_credentials=True,
     methods=["GET", "POST", "OPTIONS", "PUT", "DELETE"],
     allow_headers=["Content-Type", "Authorization"]
)

# MongoDB URI and Flask configuration
app.config["MONGO_URI"] = "mongodb+srv://project:project@cluster0.1v6hxba.mongodb.net/database?retryWrites=true&w=majority"
app.config["JWT_SECRET_KEY"] = "your_jwt_secret_key"
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(hours=1)

# Initialize Mongo and JWT manager
mongo = PyMongo(app)
jwt = JWTManager(app)





from flask import request, jsonify, send_file

# Flask route to handle file downloads
@app.route('/files/download', methods=['GET'])
def download_file():
    """
    Download a file based on its filepath
    """
    try:
        file_path = request.args.get('filePath')
        app.logger.info(f"Download requested for file: {file_path}")
        
        if not file_path:
            app.logger.error("No file path provided")
            return jsonify({
                'success': False,
                'message': 'File path is required'
            }), 400
            
        # Security check to prevent directory traversal
        if '..' in file_path or file_path.startswith('/'):
            app.logger.error(f"Security violation attempt with path: {file_path}")
            return jsonify({
                'success': False,
                'message': 'Invalid file path'
            }), 403
            
        # Define the base upload directory
        base_upload_dir = os.path.join(app.root_path, 'uploads')
        app.logger.info(f"Base upload directory: {base_upload_dir}")
        
        # First try with the path as is
        absolute_path = os.path.join(base_upload_dir, file_path)
        app.logger.info(f"Trying absolute path: {absolute_path}")
        
        # If the file doesn't exist directly, try alternative paths
        if not os.path.exists(absolute_path):
            # Try without any starting directories
            file_name = os.path.basename(file_path)
            alt_path = os.path.join(base_upload_dir, file_name)
            app.logger.info(f"File not found, trying alternative path: {alt_path}")
            
            if os.path.exists(alt_path):
                absolute_path = alt_path
            else:
                # Try searching for the file in the uploads directory
                app.logger.info("Searching for file in uploads directory")
                for root, dirs, files in os.walk(base_upload_dir):
                    if file_name in files:
                        absolute_path = os.path.join(root, file_name)
                        app.logger.info(f"Found file at: {absolute_path}")
                        break
                
                # If still not found, return error
                if not os.path.exists(absolute_path):
                    app.logger.error(f"File not found after all attempts: {file_path}")
                    return jsonify({
                        'success': False,
                        'message': f'File not found: {file_path}'
                    }), 404
        
        # Get filename from path
        file_name = os.path.basename(file_path)
        app.logger.info(f"Sending file: {file_name} from {absolute_path}")
        
        # Return the file as an attachment
        return send_file(
            absolute_path,
            as_attachment=True,
            download_name=file_name
        )
        
    except Exception as e:
        app.logger.error(f"Error downloading file: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Error downloading file',
            'error': str(e)
        }), 500

# Add a route to view files in browser
@app.route('/files/view', methods=['GET'])
def view_file():
    """
    View a file in the browser based on filepath
    """
    try:
        file_path = request.args.get('filePath')
        app.logger.info(f"View requested for file: {file_path}")
        
        if not file_path:
            app.logger.error("No file path provided")
            return jsonify({
                'success': False,
                'message': 'File path is required'
            }), 400
            
        # Security check to prevent directory traversal
        if '..' in file_path or file_path.startswith('/'):
            app.logger.error(f"Security violation attempt with path: {file_path}")
            return jsonify({
                'success': False,
                'message': 'Invalid file path'
            }), 403
            
        # Define the base upload directory
        base_upload_dir = os.path.join(app.root_path, 'uploads')
        
        # First try with the path as is
        absolute_path = os.path.join(base_upload_dir, file_path)
        
        # If the file doesn't exist directly, try alternative paths
        if not os.path.exists(absolute_path):
            # Try without any starting directories
            file_name = os.path.basename(file_path)
            alt_path = os.path.join(base_upload_dir, file_name)
            
            if os.path.exists(alt_path):
                absolute_path = alt_path
            else:
                # Try searching for the file in the uploads directory
                for root, dirs, files in os.walk(base_upload_dir):
                    if file_name in files:
                        absolute_path = os.path.join(root, file_name)
                        break
                
                # If still not found, return error
                if not os.path.exists(absolute_path):
                    app.logger.error(f"File not found after all attempts: {file_path}")
                    return jsonify({
                        'success': False,
                        'message': f'File not found: {file_path}'
                    }), 404
        
        # Get filename from path
        file_name = os.path.basename(file_path)
        app.logger.info(f"Sending file for viewing: {file_name} from {absolute_path}")
        
        # Return the file to be viewed in browser (not as an attachment)
        return send_file(absolute_path)
        
    except Exception as e:
        app.logger.error(f"Error viewing file: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Error viewing file',
            'error': str(e)
        }), 500
# Updated Flask route to correctly serve uploaded files

############################"
###################################"" Signup 
@app.route('/auth/signup', methods=['POST', 'OPTIONS'])
def signup():
    if request.method == 'OPTIONS':
        return '', 200

    data = request.get_json()

    # Check if all required fields are provided
    required_fields = ["firstName", "lastName", "email", "password", "role", "gender"]
    if not all(field in data for field in required_fields):
        return jsonify({"message": "Missing required fields"}), 400

    hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())

    existing_user = mongo.db.users.find_one({"email": data['email']})
    if existing_user:
        return jsonify({"message": "User already exists"}), 400

    # Create new user with complete address including state
    new_user = {
        "firstName": data.get('firstName'),
        "lastName": data.get('lastName'),
        "birthDate": data.get('birthDate'),
        "gender": data.get('gender'),
        "phone": data.get('phone'),
        "chifaNumber": data.get('chifaNumber'),
        "address": {
            "street": data.get('address', {}).get('street', ''),
            "city": data.get('address', {}).get('city', ''),
            "state": data.get('address', {}).get('state', ''),  # Add this line
            "postalCode": data.get('address', {}).get('postalCode', ''),
            "country": data.get('address', {}).get('country', '')
        },
        "email": data.get('email'),
        "password": hashed_password,
        "role": data.get('role'),
        "createdAt": datetime.utcnow()
    }

    if data.get('role') == 'doctor':
        new_user['specialization'] = data.get('specialization')
        new_user['consultationFee'] = data.get('consultationFee')

    result = mongo.db.users.insert_one(new_user)
    access_token = create_access_token(identity=data['email'])

    return jsonify({
        "message": "Signup successful",
        "token": access_token,
        "userId": str(result.inserted_id)
    }), 201
##########################################################
################################################################
###############################################################""
# Login Route
##########################################################
@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()

    # Check if email and password are provided
    if not data.get('email') or not data.get('password'):
        return jsonify({"message": "Email and password are required"}), 400

    # Find the user in the database
    user = mongo.db.users.find_one({"email": data['email']})

    if user:
        # Check the password using bcrypt
        if bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
            # Generate JWT token
            access_token = create_access_token(identity=data['email'])
            
            # Check if the role is 'doctor' and include specialization
            user_data = {
                "_id": str(user['_id']),  # Include _id as a string
                "role": user.get('role'),
                "email": user.get('email'),
                "firstName": user.get('firstName'),
            }
            
            # If role is doctor, include the specialization
            if user.get('role') == 'doctor':
                user_data['specialization'] = user.get('specialization')

            return jsonify({
                "message": "Login successful",
                "token": access_token,
                "user": user_data
            })
        else:
            return jsonify({"message": "Invalid password"}), 401
    else:
        return jsonify({"message": "User not found"}), 404

##########################################################
##########################################################
#########################Search doctor#######################################
###############################################################""
# Simple working search endpoint - add this to your existing Flask app

@app.route('/doctors/search', methods=['GET'])
def search_doctors():
    try:
        query = request.args.get('query', '').strip()
        search_type = request.args.get('type', 'all')
        
        print(f"Search request - Query: '{query}', Type: '{search_type}'")  # Debug log
        
        if not query:
            return jsonify({"success": False, "message": "Query parameter is required"}), 400
        
        # Build search condition
        search_condition = {"role": "doctor"}
        
        # Create case-insensitive regex pattern
        regex_pattern = {"$regex": query, "$options": "i"}
        
        if search_type == 'name':
            # Split the query to handle full names like "sofiane besa"
            query_parts = query.strip().split()
            
            if len(query_parts) == 1:
                # Single word - search in both firstName and lastName
                search_condition["$or"] = [
                    {"firstName": regex_pattern},
                    {"lastName": regex_pattern}
                ]
            else:
                # Multiple words - create conditions for full name matching
                name_conditions = []
                
                # Try exact order: "firstName lastName"
                if len(query_parts) >= 2:
                    first_name_pattern = {"$regex": query_parts[0], "$options": "i"}
                    last_name_pattern = {"$regex": query_parts[1], "$options": "i"}
                    name_conditions.append({
                        "$and": [
                            {"firstName": first_name_pattern},
                            {"lastName": last_name_pattern}
                        ]
                    })
                
                # Try reverse order: "lastName firstName"
                if len(query_parts) >= 2:
                    first_name_pattern = {"$regex": query_parts[1], "$options": "i"}
                    last_name_pattern = {"$regex": query_parts[0], "$options": "i"}
                    name_conditions.append({
                        "$and": [
                            {"firstName": first_name_pattern},
                            {"lastName": last_name_pattern}
                        ]
                    })
                
                # Also search each part individually
                for part in query_parts:
                    part_pattern = {"$regex": part, "$options": "i"}
                    name_conditions.extend([
                        {"firstName": part_pattern},
                        {"lastName": part_pattern}
                    ])
                
                search_condition["$or"] = name_conditions
        elif search_type == 'specialty':
            search_condition["specialization"] = regex_pattern
        elif search_type == 'location':
            search_condition["$or"] = [
                {"address.city": regex_pattern},
                {"address.state": regex_pattern},
                {"address.country": regex_pattern}
            ]
        else:  # 'all' or default
            # Split the query to handle full names
            query_parts = query.strip().split()
            
            search_conditions = []
            
            # Handle full name search
            if len(query_parts) >= 2:
                # Try "firstName lastName" combination
                first_name_pattern = {"$regex": query_parts[0], "$options": "i"}
                last_name_pattern = {"$regex": query_parts[1], "$options": "i"}
                search_conditions.append({
                    "$and": [
                        {"firstName": first_name_pattern},
                        {"lastName": last_name_pattern}
                    ]
                })
                
                # Try "lastName firstName" combination
                first_name_pattern = {"$regex": query_parts[1], "$options": "i"}
                last_name_pattern = {"$regex": query_parts[0], "$options": "i"}
                search_conditions.append({
                    "$and": [
                        {"firstName": first_name_pattern},
                        {"lastName": last_name_pattern}
                    ]
                })
            
            # Add individual field searches
            search_conditions.extend([
                {"firstName": regex_pattern},
                {"lastName": regex_pattern},
                {"specialization": regex_pattern},
                {"address.city": regex_pattern},
                {"address.state": regex_pattern},
                {"address.country": regex_pattern},
                {"address.postalCode": regex_pattern},
                {"address.street": regex_pattern},
                {"phone": regex_pattern}
            ])
            
            search_condition["$or"] = search_conditions
        
        print(f"Search condition: {search_condition}")  # Debug log
        
        # Execute search
        doctors_cursor = mongo.db.users.find(search_condition).limit(50)
        
        doctor_list = []
        for doctor in doctors_cursor:
            try:
                doctor_data = {
                    "id": str(doctor.get('_id')),
                    "firstName": doctor.get('firstName', ''),
                    "lastName": doctor.get('lastName', ''),
                    "email": doctor.get('email', ''),
                    "specialization": doctor.get('specialization', ''),
                    "phone": doctor.get('phone', ''),
                    "consultationFee": doctor.get('consultationFee', ''),
                    "role": doctor.get('role', '')
                }
                
                # Handle address safely
                if 'address' in doctor and doctor['address']:
                    doctor_data["address"] = {
                        "city": doctor['address'].get('city', ''),
                        "state": doctor['address'].get('state', ''),
                        "postalCode": doctor['address'].get('postalCode', ''),
                        "country": doctor['address'].get('country', ''),
                        "street": doctor['address'].get('street', '')
                    }
                else:
                    doctor_data["address"] = {
                        "city": '',
                        "state": '',
                        "postalCode": '',
                        "country": '',
                        "street": ''
                    }
                
                doctor_list.append(doctor_data)
                
            except Exception as e:
                print(f"Error processing doctor: {e}")
                continue
        
        print(f"Found {len(doctor_list)} doctors")  # Debug log
        
        if doctor_list:
            return jsonify({
                "success": True, 
                "doctors": doctor_list,
                "totalResults": len(doctor_list),
                "searchQuery": query,
                "searchType": search_type
            }), 200
        else:
            return jsonify({
                "success": False, 
                "message": f"No doctors found for '{query}'",
                "doctors": [],
                "totalResults": 0
            }), 200  # Changed to 200 instead of 404
            
    except Exception as e:
        print(f"Search error: {str(e)}")  # Debug log
        import traceback
        traceback.print_exc()  # Print full error trace
        return jsonify({
            "success": False, 
            "message": "Internal server error",
            "error": str(e)  # Include error in response for debugging
        }), 500

@app.route('/doctors/suggestions', methods=['GET'])
def get_search_suggestions():
    try:
        query = request.args.get('query', '').strip()
        search_type = request.args.get('type', 'all')
        
        if not query or len(query) < 2:
            return jsonify({"success": True, "suggestions": []}), 200
        
        suggestions = []
        regex_pattern = {"$regex": f"^{query}", "$options": "i"}
        
        if search_type in ['name', 'all']:
            # Get name suggestions - handle both single names and full names
            query_parts = query.strip().split()
            
            name_conditions = []
            
            # Search for names starting with the query
            regex_pattern_start = {"$regex": f"^{query}", "$options": "i"}
            name_conditions.extend([
                {"firstName": regex_pattern_start},
                {"lastName": regex_pattern_start}
            ])
            
            # If multiple words, also search for full name combinations
            if len(query_parts) >= 2:
                first_pattern = {"$regex": f"^{query_parts[0]}", "$options": "i"}
                # For the last part, allow partial matching
                last_pattern = {"$regex": query_parts[-1], "$options": "i"}
                name_conditions.append({
                    "$and": [
                        {"firstName": first_pattern},
                        {"lastName": last_pattern}
                    ]
                })
            
            name_docs = mongo.db.users.find(
                {
                    "role": "doctor",
                    "$or": name_conditions
                },
                {"firstName": 1, "lastName": 1}
            ).limit(10)
            
            for doc in name_docs:
                full_name = f"{doc.get('firstName', '')} {doc.get('lastName', '')}".strip()
                if full_name and full_name not in suggestions:
                    suggestions.append(full_name)
        
        if search_type in ['specialty', 'all']:
            # Get specialty suggestions
            specialty_docs = mongo.db.users.find(
                {
                    "role": "doctor",
                    "specialization": regex_pattern
                },
                {"specialization": 1}
            ).limit(5)
            
            for doc in specialty_docs:
                specialty = doc.get('specialization', '')
                if specialty and specialty not in suggestions:
                    suggestions.append(specialty)
        
        if search_type in ['location', 'all']:
            # Get location suggestions
            location_docs = mongo.db.users.find(
                {
                    "role": "doctor",
                    "$or": [
                        {"address.city": regex_pattern},
                        {"address.state": regex_pattern}
                    ]
                },
                {"address": 1}
            ).limit(5)
            
            for doc in location_docs:
                if 'address' in doc:
                    city = doc['address'].get('city', '')
                    state = doc['address'].get('state', '')
                    if city and city not in suggestions:
                        suggestions.append(city)
                    if state and state not in suggestions:
                        suggestions.append(state)
        
        return jsonify({
            "success": True,
            "suggestions": suggestions[:10]  # Limit to 10 suggestions
        }), 200
        
    except Exception as e:
        print(f"Suggestions error: {str(e)}")
        return jsonify({"success": True, "suggestions": []}), 200  # Return empty suggestions on error
##########################################################
################################################################
###############################################################""
##########################################################
################################################################
###############################################################""
##########################################################
##################INSERT APPOINTEMENT ##########################
###############################################################""
from bson.objectid import ObjectId

import json

# Update these routes in app.py

@app.route('/uploads/<path:filename>', methods=['GET'])
def serve_file(filename):
    """
    Serve uploaded files through a secure route
    """
    try:
        # Log the requested filename for debugging
        print(f"File requested: {filename}")
        
        # Create the full path to the uploads directory using the correct structure
        uploads_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
        file_path = os.path.join(uploads_dir, filename)
        
        # Log the actual file path being checked
        print(f"Looking for file at: {file_path}")
        
        # Ensure the file exists
        if not os.path.isfile(file_path):
            print(f"File not found: {file_path}")
            return jsonify({"message": "File not found"}), 404
            
        # Log successful file access
        print(f"Serving file: {file_path}")
        
        # Serve the file to the client with the appropriate MIME type
        return send_file(file_path)
    except Exception as e:
        print(f"Error serving file: {str(e)}")
        return jsonify({"message": str(e)}), 500


# Update the appointment creation route to store files properly
@app.route('/appointments', methods=['POST'])
def create_appointment():
    # Log the incoming form data and file
    print("Received form data:", request.form)
    print("Received files:", request.files)
    
    appointment_data = request.form.get('appointmentData')  # This contains the appointment details as a JSON string
    files = request.files.getlist('files')  # Get multiple files if any
    
    # Log the appointment data to check what is being received
    print("Appointment Data:", appointment_data)
    
    if not appointment_data:
        return jsonify({"message": "Missing appointment data"}), 400
    
    # Parse the appointment data string to a dictionary
    try:
        appointment_data = json.loads(appointment_data)  # Parse the JSON data
        print("Parsed Appointment Data:", appointment_data)
    except Exception as e:
        return jsonify({"message": "Invalid appointment data"}), 400
    
    required_fields = ["appointmentDate", "appointmentTime", "notes", "doctorId", "userId"]
    missing_fields = [field for field in required_fields if field not in appointment_data]
    if missing_fields:
        return jsonify({"message": f"Missing fields: {', '.join(missing_fields)}"}), 400
    
    try:
        doctor_id = ObjectId(appointment_data['doctorId'])
        user_id = ObjectId(appointment_data['userId'])
    except Exception as e:
        return jsonify({"message": "Invalid doctorId or userId format"}), 400
    
    # Check if the doctor exists
    doctor = mongo.db.users.find_one({"_id": doctor_id, "role": "doctor"})
    if not doctor:
        return jsonify({"message": "Doctor not found"}), 404
    
    # Check if the user is on the blacklist for this doctor
    blacklist_entry = mongo.db.blacklist.find_one({
        "userId": user_id,
        "doctorId": str(doctor_id)  # Note: doctorId is stored as string in blacklist collection
    })
    
    if blacklist_entry:
        ban_date = blacklist_entry.get('dateBanned', 'unknown date')
        if isinstance(ban_date, datetime):
            ban_date = ban_date.strftime('%Y-%m-%d %H:%M:%S')
        return jsonify({
            "message": "You cannot book an appointment with this doctor as you are on their blacklist",
            "blacklisted": True,
            "dateBanned": ban_date
        }), 403  # 403 Forbidden HTTP status code
    
    # Check if an appointment already exists with the same date, time, and doctor ID
    existing_appointment = mongo.db.appointments.find_one({
        "doctorId": doctor_id,
        "appointmentDate": appointment_data['appointmentDate'],
        "appointmentTime": appointment_data['appointmentTime']
    })
    
    if existing_appointment:
        return jsonify({
            "message": "An appointment already exists with this doctor at the specified date and time",
            "conflict": True
        }), 409  # 409 Conflict HTTP status code
    
    # Ensure uploads directory exists with absolute path
    uploads_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'uploads')
    os.makedirs(uploads_dir, exist_ok=True)
    print(f"Uploads directory: {uploads_dir}")
    
    # Handle file upload and save file paths
    file_paths = []  # List to store paths of uploaded files
    for file in files:
        if file and file.filename:
            # Secure the filename to prevent directory traversal attacks
            from werkzeug.utils import secure_filename
            filename = secure_filename(file.filename)
            
            # Save file with forward slashes for path consistency
            file_path = f"uploads/{filename}"  # Store relative path in DB
            abs_file_path = os.path.join(uploads_dir, filename)  # Absolute path for saving
            
            # Save the file
            file.save(abs_file_path)
            file_paths.append(file_path)
            
            print(f"File saved at: {abs_file_path}")
            print(f"Stored path in DB: {file_path}")
    
    # Create the appointment with file paths
    appointment = {
        "doctorId": doctor_id,
        "userId": user_id,
        "appointmentDate": appointment_data['appointmentDate'],
        "appointmentTime": appointment_data['appointmentTime'],
        "notes": appointment_data.get('notes', ''),
        "filePaths": file_paths,  # Store the list of file paths
        "status": "pending"  # Add a default status
    }
    
    # Insert into the database
    appointment_id = mongo.db.appointments.insert_one(appointment).inserted_id
    
    return jsonify({
        "message": "Appointment created successfully",
        "appointmentId": str(appointment_id),
        "filePaths": file_paths  # Return the file paths in the response
    }), 201
##########################################################
################################################################
###############################################################""
####################GET APOINTMENTS##########################
################################################################
###############################################################""
# Replace your existing get_appointments_for_doctor function with this enhanced version
from datetime import datetime

@app.route('/appointments/doctor/<doctor_id>', methods=['GET'])
def get_appointments_for_doctor(doctor_id):
    try:
        # Get current date and time
        current_datetime = datetime.now()
        current_date = current_datetime.strftime('%Y-%m-%d')
        current_time = current_datetime.strftime('%H:%M')
        
        # Fetch appointments where the doctorId matches
        doctor_appointments = mongo.db.appointments.find({"doctorId": ObjectId(doctor_id)})
        
        appointments_list = []
        appointments_to_move_upcoming = []
        
        for appointment in doctor_appointments:
            # Check appointment status
            appointment_date = appointment.get('appointmentDate')
            
            # Get user info for this appointment
            user = mongo.db.users.find_one({"_id": appointment['userId']})
            if not user:
                continue  # Skip if user not found
                
            patient_name = f"{user.get('firstName', '')} {user.get('lastName', '')}"
            
            # If appointment is today, move to upcoming collection
            if appointment_date == current_date:
                appointment_with_user = {
                    "appointment": appointment,
                    "patientName": patient_name
                }
                appointments_to_move_upcoming.append(appointment_with_user)
                continue
                
            # For all other appointments (past and future), add to the response list
            appointment_data = {
                "appointmentDate": appointment['appointmentDate'],
                "userId": str(appointment['userId']),
                "appointmentTime": appointment['appointmentTime'],
                "appointmentId": str(appointment['_id']),
                "notes": appointment.get('notes', ''),
                "patientName": patient_name,
                "status": appointment.get('status', 'pending'),
                "warnings": appointment.get('warnings', 0),
                "filePaths": appointment.get('filePaths', []),
                "hasFiles": bool(appointment.get('filePaths', [])),
                "patientDetails": {
                    "phone": user.get('phone', ''),
                    "gender": user.get('gender', ''),
                    "address": user.get('address', {}),
                    "birthDate": user.get('birthDate', ''),
                    "chifaNumber": user.get('chifaNumber', ''),
                    "email": user.get('email', '')
                }
            }
            
            appointments_list.append(appointment_data)
        
        # Move today's appointments to upcoming collection
        for item in appointments_to_move_upcoming:
            appointment = item["appointment"]
            patient_name = item["patientName"]
            
            # Create upcoming record
            upcoming_record = {
                "userId": appointment['userId'],
                "doctorId": ObjectId(doctor_id),
                "appointmentDate": appointment['appointmentDate'],
                "appointmentTime": appointment['appointmentTime'],
                "patientName": patient_name,
                "status": appointment.get('status', 'pending'),
                "notes": appointment.get('notes', ''),
                "reason": appointment.get('reason', ''),
                "filePaths": appointment.get('filePaths', []),
                "warnings": appointment.get('warnings', 0),
                "movedAt": current_datetime
            }
            
            # Insert into upcoming collection
            mongo.db.upcoming.insert_one(upcoming_record)
            
            # Remove from appointments collection
            mongo.db.appointments.delete_one({"_id": appointment['_id']})
        
        # Create message for moved appointments
        message = None
        if appointments_to_move_upcoming:
            message = f"{len(appointments_to_move_upcoming)} today's appointments were moved to upcoming."
        
        return jsonify({
            "appointments": appointments_list,
            "message": message
        }), 200
        
    except Exception as e:
        return jsonify({"message": str(e)}), 500
##########################################################
################################################################
###############################################################""
##########################################################
################################################################
###############################################################""
##########################################################
##################DELETE  APPOINTEMENT ##########################
###############################################################""
@app.route('/appointments/<appointment_id>', methods=['DELETE'])
def delete_appointment(appointment_id):
    try:
        # Validate appointment_id format
        if not ObjectId.is_valid(appointment_id):
            return jsonify({
                "status": "error",
                "message": "Invalid appointment ID format",
                "data": None
            }), 400

        # Find the appointment to be deleted
        appointment = mongo.db.appointments.find_one({"_id": ObjectId(appointment_id)})
        
        if not appointment:
            return jsonify({
                "status": "error",
                "message": "Appointment not found",
                "data": None
            }), 404

        # Prepare for history archive
        appointment_dict = dict(appointment)
        original_id = appointment_dict.pop('_id', None)
        
        # Add metadata for history
        appointment_dict.update({
            "original_id": str(original_id),
            "status": "rejected",
            "rejected_at": datetime.now().isoformat(),
            "action": "deleted"
        })
        
        # Archive to history
        mongo.db.historique.insert_one(appointment_dict)
        
        # Delete from active appointments
        delete_result = mongo.db.appointments.delete_one({"_id": ObjectId(appointment_id)})
        
        if delete_result.deleted_count == 1:
            return jsonify({
                "status": "success",
                "message": "Appointment deleted and archived",
                "data": {
                    "appointment_id": appointment_id,
                    "patient_name": appointment.get('patientName', 'Unknown')
                }
            }), 200
        else:
            return jsonify({
                "status": "error",
                "message": "No documents were deleted",
                "data": None
            }), 500

    except Exception as e:
        print(f"Error deleting appointment {appointment_id}: {str(e)}")
        return jsonify({
            "status": "error",
            "message": "Internal server error",
            "details": str(e),
            "data": None
        }), 500








@app.route('/upcoming/doctor/<appointment_id>', methods=['DELETE'])
def delete_upcomingg(appointment_id):
    try:
        # Validate appointment_id format
        if not ObjectId.is_valid(appointment_id):
            return jsonify({
                "status": "error",
                "message": "Invalid appointment ID format",
                "data": None
            }), 400

        # Find the appointment to be deleted
        appointment = mongo.db.upcoming.find_one({"_id": ObjectId(appointment_id)})
        
        if not appointment:
            return jsonify({
                "status": "error",
                "message": "Appointment not found",
                "data": None
            }), 404

        # Prepare for history archive
        appointment_dict = dict(appointment)
        original_id = appointment_dict.pop('_id', None)
        
        # Add metadata for history
        appointment_dict.update({
            "original_id": str(original_id),
            "status": "rejected",
            "rejected_at": datetime.now().isoformat(),
            "action": "deleted"
        })
        
        # Archive to history
        mongo.db.historique.insert_one(appointment_dict)
        
        # Delete from active appointments
        delete_result = mongo.db.upcoming.delete_one({"_id": ObjectId(appointment_id)})
        
        if delete_result.deleted_count == 1:
            return jsonify({
                "status": "success",
                "message": "Appointment deleted and archived",
                "data": {
                    "appointment_id": appointment_id,
                    "patient_name": appointment.get('patientName', 'Unknown')
                }
            }), 200
        else:
            return jsonify({
                "status": "error",
                "message": "No documents were deleted",
                "data": None
            }), 500

    except Exception as e:
        print(f"Error deleting appointment {appointment_id}: {str(e)}")
        return jsonify({
            "status": "error",
            "message": "Internal server error",
            "details": str(e),
            "data": None
        }), 500

##########################################################
################################################################
###############################################################""
##########################################################
################################################################
###############################################################""
##########################################################
##################INSERT UPCOMING  ##########################
###############################################################""
@app.route('/appointments/upcoming', methods=['POST'])
def create_upcoming_appointment():
    data = request.get_json()
    
    # Log the incoming data to check if all fields are present
    print("Received data:", data)
    
    # Check if required fields are provided
    required_fields = ["appointmentDate", "appointmentTime", "patientName", "doctorId"]
    missing_fields = [field for field in required_fields if field not in data]
        
    if missing_fields:
        return jsonify({"message": f"Missing fields: {', '.join(missing_fields)}"}), 400
    
    # Create the new upcoming appointment document
    upcoming_appointment = {
        "appointmentDate": data['appointmentDate'],
        "appointmentTime": data['appointmentTime'],
        "patientName": data['patientName'],
        "userId": data['userId'],
        "doctorId": data['doctorId'],
        "status": "Upcoming",  # Set the initial status to "Upcoming"
        "createdAt": datetime.utcnow()  # Get current UTC time
    }
    
    # Add file paths to the upcoming appointment if they exist in the data
    if 'filePaths' in data and data['filePaths']:
        upcoming_appointment["filePaths"] = data['filePaths']
    
    # Insert the document into the 'Upcoming' collection
    mongo.db.upcoming.insert_one(upcoming_appointment)
    
    return jsonify({
        "message": "Upcoming appointment created successfully", 
        "appointment": upcoming_appointment
    }), 201





################################################################
###############################################################""
##########################################################
##################GET UPCOMING  ##########################
###############################################################""
@app.route('/appointments/upcoming/doctor/<doctor_id>', methods=['GET'])
def get_upcoming_appointments_for_doctor(doctor_id):
    try:
        # Validate doctor_id format
        try:
            doctor_oid = ObjectId(doctor_id)
        except InvalidId:
            return jsonify({"message": "Invalid doctor ID format"}), 400

        current_datetime = datetime.now()
        current_date = current_datetime.strftime('%Y-%m-%d')
        current_time = current_datetime.strftime('%H:%M')
        
        # Get all appointments regardless of status
        doctor_appointments = mongo.db.upcoming.find({
            "doctorId": doctor_oid
        })
        
        appointments_list = []
        appointments_to_move = []
        
        for appointment in doctor_appointments:
            # Skip if required fields are missing
            appointment_date = appointment.get('appointmentDate')
            appointment_time = appointment.get('appointmentTime')
            if not appointment_date or not appointment_time:
                continue  # Skip malformed appointments

            # Check if appointment has passed
            is_passed = False
            if appointment_date < current_date:
                is_passed = True
            elif appointment_date == current_date and appointment_time < current_time:
                is_passed = True
                
            if is_passed:
                appointments_to_move.append(appointment)
                continue
                
            # Process valid upcoming appointments
            user_id = appointment.get('userId')
            user_details = None
            
            if user_id:
                try:
                    user = mongo.db.users.find_one({"_id": ObjectId(user_id)})
                    if user:
                        user_details = {
                            "gender": user.get('gender'),
                            "phone": user.get('phone'),
                            "address": user.get('address'),
                            "email": user.get('email'),
                            "firstName": user.get('firstName'),
                            "lastName": user.get('lastName'),
                            "birthDate": user.get('birthDate'),
                            "chifaNumber": user.get('chifaNumber')
                        }
                except InvalidId:
                    pass  # Skip invalid user IDs
            
            appointment_data = {
                "userId": str(user_id) if user_id else None,
                "appointmentDate": appointment_date,
                "appointmentTime": appointment_time,
                "patientName": appointment.get('patientName', ''),
                "status": appointment.get('status', 'Upcoming'),
                "appointmentId": str(appointment['_id']),
                "notes": appointment.get('notes', ''),
                "reason": appointment.get('reason', ''),
                "filePaths": appointment.get('filePaths', []),
                "hasFiles": len(appointment.get('filePaths', [])) > 0,
                "userDetails": user_details
            }
            appointments_list.append(appointment_data)
        
        # Move passed appointments to history
        moved_count = 0
        for appointment in appointments_to_move:
            # Preserve all original fields
            history_record = {**appointment}
            # Update status and add timestamp
            history_record['status'] = "Completed"
            history_record['completedAt'] = current_datetime
            
            try:
                # Insert into history and delete from upcoming
                mongo.db.historique.insert_one(history_record)
                mongo.db.upcoming.delete_one({"_id": appointment['_id']})
                moved_count += 1
            except Exception:
                continue  # Skip failed operations
        
        message = f"{moved_count} passed appointments moved to history" if moved_count else None
        
        return jsonify({
            "appointments": appointments_list,
            "message": message
        }), 200
        
    except Exception as e:
        return jsonify({"message": "Server error: " + str(e)}), 500
        
@app.route('/users/profile/<user_id>', methods=['GET'])
def get_user_profile(user_id):
    """
    Retrieve user profile data from the users collection
    
    Args:
        user_id (str): The ID of the user to get profile for
        
    Returns:
        JSON response with user profile data
    """
    try:
        # Validate user_id format
        if not ObjectId.is_valid(user_id):
            return jsonify({
                'success': False,
                'message': 'Invalid user ID format',
                'user': None
            }), 400
            
        # Query the users collection for the user with matching ID
        user = mongo.db.users.find_one({'_id': ObjectId(user_id)})
        
        if not user:
            return jsonify({
                'success': False,
                'message': 'User not found',
                'user': None
            }), 404
            
        # Remove sensitive data
        if 'password' in user:
            del user['password']
            
        # Convert ObjectId to string for JSON serialization
        user['_id'] = str(user['_id'])
        
        # Create a user profile object with all possible fields from signup
        # Mapping correctly to database field names
        user_profile = {
            '_id': user['_id'],
            'firstName': user.get('firstName', ''),
            'lastName': user.get('lastName', ''),
            'email': user.get('email', ''),
            'phone': user.get('phone', ''),
            'address': {
                'line1': user.get('address', {}).get('street', ''),
                'line2': f"{user.get('address', {}).get('city', '')}, {user.get('address', {}).get('state', '')}, {user.get('address', {}).get('postalCode', '')}"
            },
            'gender': user.get('gender', ''),
            'birthDate': user.get('birthDate', ''),
            'chifaNumber': user.get('chifaNumber', ''),
            'role': user.get('role', ''),
            'image': user.get('image', '')
        }
        
        # Add doctor-specific fields if role is doctor
        if user.get('role') == 'doctor':
            user_profile['specialization'] = user.get('specialization', '')
            user_profile['consultationFee'] = user.get('consultationFee', '')
        
        # Return the user profile as JSON
        return jsonify({
            'success': True,
            'message': 'User profile retrieved successfully',
            'user': user_profile
        }), 200
        
    except Exception as e:
        # Log the error on the server
        print(f"Error fetching user profile: {str(e)}")
        
        # Return an error response
        return jsonify({
            'success': False,
            'message': 'Error fetching user profile',
            'error': str(e),
            'user': None
        }), 500
# Update user profile endpoint
@app.route('/users/profile/<user_id>', methods=['PUT'])
def update_user_profile(user_id):
    """
    Update user profile data in the users collection
    
    Args:
        user_id (str): The ID of the user to update profile for
        
    Returns:
        JSON response with updated user profile data
    """
    try:
        from flask import request
        
        # Get the request data
        data = request.json
        
        # Validate user_id format
        if not ObjectId.is_valid(user_id):
            return jsonify({
                'success': False,
                'message': 'Invalid user ID format'
            }), 400
            
        # Create an update object with only the fields that should be updated
        update_data = {}
        
        # Map all possible fields from the form
        field_map = {
            'firstName': 'firstName',
            'lastName': 'lastName',
            'phone': 'phone',
            'address': 'address',
            'gender': 'gender',
            'birthDate': 'birthDate',  # Updated to match signup form
            'chifaNumber': 'chifaNumber',  # Updated to match signup form
            'specialization': 'specialization',  # For doctors
            'consultationFee': 'consultationFee'  # For doctors
        }
        
        # Only include fields that were provided in the request
        for client_field, db_field in field_map.items():
            if client_field in data:
                update_data[db_field] = data[client_field]
        
        # Handle backward compatibility with dob and chifa field names
        if 'dob' in data and 'birthDate' not in update_data:
            update_data['birthDate'] = data['dob']
            
        if 'chifa' in data and 'chifaNumber' not in update_data:
            update_data['chifaNumber'] = data['chifa']
        
        # Never update email, password or role through this endpoint
        
        # Only update if there's data to update
        if not update_data:
            return jsonify({
                'success': False,
                'message': 'No valid update data provided'
            }), 400
            
        # Update the user profile
        result = mongo.db.users.update_one(
            {'_id': ObjectId(user_id)},
            {'$set': update_data}
        )
        
        if result.matched_count == 0:
            return jsonify({
                'success': False,
                'message': 'User not found'
            }), 404
            
        # Get the updated user profile
        updated_user = mongo.db.users.find_one({'_id': ObjectId(user_id)})
        
        # Remove sensitive data
        if 'password' in updated_user:
            del updated_user['password']
            
        # Convert ObjectId to string for JSON serialization
        updated_user['_id'] = str(updated_user['_id'])
        
        # Return the updated user profile as JSON
        return jsonify({
            'success': True,
            'message': 'User profile updated successfully',
            'user': updated_user
        }), 200
        
    except Exception as e:
        # Log the error on the server
        print(f"Error updating user profile: {str(e)}")
        
        # Return an error response
        return jsonify({
            'success': False,
            'message': 'Error updating user profile',
            'error': str(e)
        }), 500
        ################################################################
#################################################################
#######################get user appointements ##########################################
################################################################
@app.route('/appointments/all/user/<user_id>', methods=['GET'])
def get_all_appointments(user_id):
    """
    Retrieve all types of appointments for a specific user
    """
    try:
        if not user_id:
            return jsonify({
                'success': False,
                'message': 'User ID is required',
                'appointments': []
            }), 400

        user_id_query = user_id
        if ObjectId.is_valid(user_id):
            user_id_object = ObjectId(user_id)
            user_id_query = {"$in": [user_id, user_id_object]}

        pending_appointments = list(mongo.db.appointments.find({
            "userId": user_id_query
        }))

        upcoming_appointments = list(mongo.db.upcoming.find({
            "userId": user_id_query
        }))

        historical_appointments = list(mongo.db.historique.find({
            "userId": user_id_query
        }))

        def get_doctor_details(doctor_id):
            if not doctor_id:
                return {"firstName": "", "lastName": ""}
            try:
                if isinstance(doctor_id, str) and ObjectId.is_valid(doctor_id):
                    doctor_id = ObjectId(doctor_id)
                doctor = mongo.db.users.find_one({"_id": doctor_id})
                if doctor:
                    return {
                "firstName": doctor.get("firstName", ""),
                "lastName": doctor.get("lastName", ""),
                "phone": doctor.get("phone", ""),
                "address": doctor.get("address", {
                    "street": "",
                    "city": "",
                    "state": "",
                    "postalCode": "",
                    "country": ""
                }),
                "specialization": doctor.get("specialization", ""),
                "consultationFee": doctor.get("consultationFee", "")
            }
            except Exception as e:
                print(f"Error fetching doctor details: {str(e)}")
            return {"firstName": "", "lastName": ""}

        def process_appointments(appointments, default_status, appointment_type):
            result = []
            for appointment in appointments:
                doctor_details = get_doctor_details(appointment.get("doctorId"))
                result.append({
                    "_id": str(appointment["_id"]),
                    "appointmentDate": appointment["appointmentDate"],
                    "appointmentTime": appointment["appointmentTime"],
                    "doctor": doctor_details,  # Changed from doctorName to doctor object
                    "userId": str(appointment["userId"]) if isinstance(appointment.get("userId"), ObjectId) else appointment.get("userId", ""),
                    "doctorId": str(appointment["doctorId"]) if isinstance(appointment.get("doctorId"), ObjectId) else appointment.get("doctorId", ""),
                    "status": appointment.get("status", default_status),
                    "notes": appointment.get("notes", ""),
                    "filePaths": appointment.get("filePaths", []),
                    "createdAt": appointment.get("createdAt", ""),
                    "type": appointment_type
                })
            return result

        processed_pending = process_appointments(pending_appointments, "Pending Confirmation", "pending")
        processed_upcoming = process_appointments(upcoming_appointments, "Upcoming", "upcoming")
        processed_historical = process_appointments(historical_appointments, "Completed", "history")

        all_appointments = processed_pending + processed_upcoming + processed_historical
        all_appointments.sort(key=lambda x: (x["appointmentDate"], x["appointmentTime"]), reverse=True)

        return jsonify({
            'success': True,
            'message': f'Found {len(all_appointments)} appointments for user',
            'pending_count': len(processed_pending),
            'upcoming_count': len(processed_upcoming),
            'history_count': len(processed_historical),
            'appointments': all_appointments
        }), 200

    except Exception as e:
        print(f"Error fetching appointments: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Error fetching appointments',
            'error': str(e),
            'appointments': []
        }), 500        
@app.route('/banlist/check/<user_id>', methods=['GET'])
def check_ban_status(user_id):
    """
    Check if a user is on the ban list for any doctor
    """
    try:
        if not user_id:
            return jsonify({
                'success': False,
                'message': 'User ID is required',
                'banned': False
            }), 400

        # Prepare user_id query (handles both string and ObjectId formats)
        user_id_query = {"$in": [user_id, ObjectId(user_id)]} if ObjectId.is_valid(user_id) else user_id

        # Find ALL ban records for the user
        ban_records = list(mongo.db.bannedlist.find({"userId": user_id_query}))

        if not ban_records:
            return jsonify({
                'success': True,
                'message': 'User is not banned',
                'banned': False
            }), 200

        # Process all ban records
        ban_info_list = []
        for ban_record in ban_records:
            doctor_id = ban_record.get("doctorId")
            doctor_details = get_doctor_details(doctor_id)
            
            ban_info = {
                "_id": str(ban_record["_id"]),
                "userId": str(ban_record["userId"]) if isinstance(ban_record.get("userId"), ObjectId) else ban_record.get("userId", ""),
                "doctorId": str(doctor_id),
                "banCount": ban_record.get("banCount", 1),
                "dateBanned": str(ban_record.get("dateBanned", "")),
                "doctor": doctor_details
            }
            ban_info_list.append(ban_info)

        return jsonify({
            'success': True,
            'message': 'User is banned by multiple doctors',
            'banned': True,
            'banInfo': ban_info_list  # Return array of all bans
        }), 200

    except Exception as e:
        print(f"Error checking ban status: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Error checking ban status',
            'error': str(e),
            'banned': False
        }), 500

@app.route('/blacklist/check/<user_id>', methods=['GET'])
def check_blacklist_status(user_id):
    """
    Check if a user is on the blacklist for any doctor
    """
    try:
        if not user_id:
            return jsonify({
                'success': False,
                'message': 'User ID is required',
                'blacklisted': False
            }), 400

        user_id_query = user_id
        if ObjectId.is_valid(user_id):
            user_id_object = ObjectId(user_id)
            user_id_query = {"$in": [user_id, user_id_object]}

        # Find ALL blacklist records for the user
        blacklist_records = list(mongo.db.blacklist.find({
            "userId": user_id_query
        }))

        if not blacklist_records:
            return jsonify({
                'success': True,
                'message': 'User is not blacklisted',
                'blacklisted': False,
                'blacklistInfo': []  # Return empty array
            }), 200

        # Process all records
        blacklist_info = []
        for record in blacklist_records:
            doctor_id = record.get("doctorId")
            doctor_details = get_doctor_details(doctor_id)
            
            blacklist_info.append({
                "_id": str(record["_id"]),
                "userId": str(record["userId"]) if isinstance(record.get("userId"), ObjectId) else record.get("userId", ""),
                "doctorId": str(record["doctorId"]) if isinstance(record.get("doctorId"), ObjectId) else record.get("doctorId", ""),
                "blacklistedOn": record.get("blacklistedOn", ""),
                "doctor": doctor_details
            })

        return jsonify({
            'success': True,
            'message': 'User is blacklisted by multiple doctors',
            'blacklisted': True,
            'blacklistInfo': blacklist_info  # Return array of records
        }), 200

    except Exception as e:
        print(f"Error checking blacklist status: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Error checking blacklist status',
            'error': str(e),
            'blacklisted': False
        }), 500
# Helper function to get doctor details
def get_doctor_details(doctor_id):
    if not doctor_id:
        return {"firstName": "", "lastName": ""}
    try:
        if isinstance(doctor_id, str) and ObjectId.is_valid(doctor_id):
            doctor_id = ObjectId(doctor_id)
        doctor = mongo.db.users.find_one({"_id": doctor_id})
        if doctor:
            return {
                "firstName": doctor.get("firstName", ""),
                "lastName": doctor.get("lastName", ""),
                "phone": doctor.get("phone", ""),
                "address": doctor.get("address", {
                    "street": "",
                    "city": "",
                    "state": "",
                    "postalCode": "",
                    "country": ""
                }),
                "specialization": doctor.get("specialization", ""),
                "consultationFee": doctor.get("consultationFee", "")
            }
    except Exception as e:
        print(f"Error fetching doctor details: {str(e)}")
    return {"firstName": "", "lastName": ""}
#################################################################    
#################################################################    
#############################user cancel apppointemnt###########################    

#################################################################    
#################################################################    

@app.route('/appointments/cancel/<appointment_id>', methods=['POST'])
def cancel_appointment(appointment_id):
    """
    Cancel a pending appointment:
    1. Move it to the historique collection with status 'Cancelled'
    2. Delete it from the appointments collection
    """
    try:
        from datetime import datetime  # Import the datetime class directly
        
        # Validate and convert appointment_id to ObjectId
        if not ObjectId.is_valid(appointment_id):
            return jsonify({
                'success': False,
                'message': 'Invalid appointment ID format'
            }), 400

        appointment_id_obj = ObjectId(appointment_id)
        
        # Find the appointment in the appointments collection
        appointment = mongo.db.appointments.find_one({"_id": appointment_id_obj})
        
        if not appointment:
            return jsonify({
                'success': False,
                'message': 'Appointment not found'
            }), 404
        
        # Add cancelled status and timestamp
        appointment['status'] = 'Cancelled'
        appointment['cancelledAt'] = datetime.utcnow()  # Now correctly using datetime.utcnow()
        
        # Insert into historique collection
        mongo.db.historique.insert_one(appointment)
        
        # Delete from appointments collection
        result = mongo.db.appointments.delete_one({"_id": appointment_id_obj})
        
        if result.deleted_count == 1:
            return jsonify({
                'success': True,
                'message': 'Appointment successfully cancelled'
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': 'Failed to delete appointment from pending list'
            }), 500
            
    except Exception as e:
        print(f"Error cancelling appointment: {str(e)}")
        return jsonify({
            'success': False,
            'message': 'Error cancelling appointment',
            'error': str(e)
        }), 500
        ##########################################################
################################################################
###############################################################""
##########################################################
################################################################
###############################################################""
##########################################################
##################DELETE  UPCOMING ##########################
###############################################################""
@app.route('/upcoming/<appointment_id>', methods=['DELETE'])
def delete_upcoming(appointment_id):
    # Try to delete the appointment by its ID
    try:
        result = mongo.db.upcoming.delete_one({"_id": ObjectId(appointment_id)})
        
        if result.deleted_count > 0:
            return jsonify({"message": "Appointment deleted successfully"}), 200
        else:
            return jsonify({"message": "Appointment not found"}), 404

    except Exception as e:
        return jsonify({"message": str(e)}), 500
    
##########################################################
################################################################
###############################################################""
##########################################################
################################################################
###############################################################""
##########################################################
##################BAN user  ##########################
###############################################################""
from datetime import datetime
from bson import ObjectId
from flask import request, jsonify

@app.route('/ban-user/<user_id>', methods=['POST'])
def ban_user(user_id):
    try:
        # Get and validate doctorId
        doctor_id = request.json.get("doctorId")
        if not doctor_id:
            return jsonify({"message": "Doctor ID is required"}), 400

        # Convert IDs to ObjectId
        user_id = ObjectId(user_id)

        # Check if already in blacklist
        if mongo.db.blacklist.find_one({"userId": user_id, "doctorId": doctor_id}):
            return jsonify({"message": "User is already blacklisted"}), 400

        # Check bannedlist
        banned_user = mongo.db.bannedlist.find_one({
            "userId": user_id,
            "doctorId": doctor_id
        })

        if banned_user:
            new_ban_count = banned_user.get("banCount", 0) + 1

            if new_ban_count >= 3:
                # Move to blacklist and remove from bannedlist
                mongo.db.blacklist.insert_one({
                    "userId": user_id,
                    "doctorId": doctor_id,
                    "dateBanned": datetime.now(),
                    "originalBanCount": new_ban_count
                })
                
                # Remove from bannedlist
                mongo.db.bannedlist.delete_one({
                    "userId": user_id,
                    "doctorId": doctor_id
                })

                return jsonify({
                    "message": "User moved to permanent blacklist",
                    "banCount": new_ban_count
                }), 200
            else:
                # Update ban count
                mongo.db.bannedlist.update_one(
                    {"userId": user_id, "doctorId": doctor_id},
                    {
                        "$set": {
                            "banCount": new_ban_count,
                            "dateBanned": datetime.now()
                        }
                    }
                )
                return jsonify({
                    "message": f"User ban count increased to {new_ban_count}",
                    "banCount": new_ban_count
                }), 200
        else:
            # First ban
            mongo.db.bannedlist.insert_one({
                "userId": user_id,
                "doctorId": doctor_id,
                "banCount": 1,
                "dateBanned": datetime.now()
            })
            return jsonify({
                "message": "First ban recorded",
                "banCount": 1
            }), 200

    except Exception as e:
        return jsonify({
            "message": "Error processing ban request",
            "error": str(e)
        }), 500

##########################################################
################################################################
###############################################################""
##########################################################
################################################################
###############################################################""
##########################################################
##################INSERT historique  ##########################
###############################################################""
@app.route('/historique', methods=['POST'])
def create_historique():
    data = request.get_json()
    
    # Log the incoming data to check if all fields are present
    print(f"Received data: {data}")
    
    # Check if required fields are provided
    required_fields = ["appointmentDate", "appointmentTime", "patientName", "doctorId", "userId"]
    missing_fields = [field for field in required_fields if field not in data]
    
    if missing_fields:
        return jsonify({"message": f"Missing fields: {', '.join(missing_fields)}"}), 400
    
    # Verify if appointmentDate and appointmentTime are in the correct format
    try:
        datetime.strptime(data['appointmentDate'], '%Y-%m-%d')  # Assuming 'YYYY-MM-DD' format
        datetime.strptime(data['appointmentTime'], '%H:%M')  # Assuming 'HH:MM' format
    except ValueError:
        return jsonify({"message": "Invalid date or time format"}), 400
    
    # Create the new history appointment document
    history_appointment = {
        "appointmentDate": data['appointmentDate'],
        "appointmentTime": data['appointmentTime'],
        "patientName": data['patientName'],
        "userId": data['userId'],  # Ensure this is correctly passed from the frontend
        "doctorId": data['doctorId'],
        "status": "completed",
        "createdAt": datetime.utcnow()
    }
    
    # Add file paths to the history appointment if they exist in the data
    if 'filePaths' in data and data['filePaths']:
        history_appointment["filePaths"] = data['filePaths']
    
    # Add notes to the history appointment if they exist in the data
    if 'notes' in data and data['notes']:
        history_appointment["notes"] = data['notes']
    
    try:
        # Insert the document into the 'historique' collection
        result = mongo.db.historique.insert_one(history_appointment)
        
        # Log the inserted document's ID and the userId that was included
        print(f"Document inserted with ID: {result.inserted_id}, userId: {data['userId']}")
        print(f"Included files: {'Yes' if 'filePaths' in history_appointment else 'No'}")
        
        # Return the inserted document with its ID for confirmation
        response_data = history_appointment.copy()
        response_data["_id"] = str(result.inserted_id)
        
        return jsonify({
            "message": "History appointment created successfully", 
            "appointment": response_data
        }), 201
    except Exception as e:
        # Handle any errors that may occur while inserting into the database
        print(f"Error inserting data into historique: {str(e)}")
        return jsonify({"message": "Error creating appointment", "error": str(e)}), 500
################################################################
###############################################################""
####################GET Banned##########################
################################################################
###############################################################


@app.route('/appointments/banned/doctor/<doctor_id>', methods=['GET'])
def get_banned_appointments_for_doctor(doctor_id):
    try:
        print(f"Doctor ID received: {doctor_id}")
        # Find the banned appointments for the doctor
        banned_appointments = mongo.db.bannedlist.find({
            "doctorId": doctor_id  # Filter by doctorId
        })
        
        banned_list = []
        for appointment in banned_appointments:
            # Fetch the user details based on userId
            user = mongo.db.users.find_one({"_id": ObjectId(appointment["userId"])})
            
            if user:
                first_name = user["firstName"]
                last_name = user["lastName"]
                full_name = f"{first_name} {last_name}"  # Full name

                # Prepare the appointment data
                appointment_data = {
               "userId": ObjectId(appointment["userId"]),  # Corrected the typo from "usedId" to "userId"
               "patientName": full_name,  # Use full name from users collection
               "banCount": appointment['banCount'],  # Keeping the ban count as is
                "dateBanned": appointment['dateBanned'].strftime('%Y-%m-%d %H:%M:%S')  # Format dateBanned
}

                banned_list.append(appointment_data)

        # Print the banned appointments to the console for debugging
        print("Banned Appointments:", banned_list)  # This will print to the server log

        return jsonify({"appointments": banned_list}), 200
    except Exception as e:
        return jsonify({"message": str(e)}), 500





################################################################
###############################################################""
####################GET Black list##########################
################################################################
###############################################################
@app.route('/appointments/blacklist/doctor/<doctor_id>', methods=['GET'])
def get_blacklisted_patients(doctor_id):
    try:
        # Fetch blacklisted appointments for a given doctor
        blacklisted_appointments = mongo.db.blacklist.find({
            "doctorId": doctor_id  # Use the doctorId passed in the URL
        })
        
        blacklisted_patients = []
        
        # Loop through the blacklisted appointments to get detailed data
        for appointment in blacklisted_appointments:
            # Fetch user details based on userId
            user = mongo.db.users.find_one({"_id": ObjectId(appointment["userId"])})
            
            if user:
                full_name = f"{user['firstName']} {user['lastName']}"  # Full name of the patient

                # Prepare the blacklisted appointment data
                patient_data = {
                    "userId": ObjectId(appointment["userId"]),  # Corrected the typo from "usedId" to "userId"
                    "patientName": full_name,
                    "dateBanned": appointment["dateBanned"].strftime('%Y-%m-%d %H:%M:%S'),  # Format date
                }
                blacklisted_patients.append(patient_data)

        return jsonify({"appointments": blacklisted_patients}), 200

    except Exception as e:
        return jsonify({"message": str(e)}), 500

################################################################
###############################################################""
####################remove from blacklist##########################        
# Add this import at the top of your Flask file if not already present
# from bson import ObjectId

@app.route('/appointments/blacklist/remove', methods=['POST'])
def remove_from_blacklist():
    print("=== Remove from blacklist endpoint called ===")  # Debug log
    try:
        # Get the JSON data from the request body
        data = request.get_json()
        print(f"Received data: {data}")  # Debug log
        
        # Validate required fields
        if not data or 'userId' not in data or 'doctorId' not in data:
            print("Missing required fields")  # Debug log
            return jsonify({"message": "userId and doctorId are required"}), 400
        
        user_id = data['userId']
        doctor_id = data['doctorId']
        print(f"Processing removal - userId: {user_id}, doctorId: {doctor_id}")  # Debug log
        
        # Remove the document from blacklist collection where userId and doctorId match
        # userId is stored as ObjectId, doctorId is stored as string
        query = {
            "userId": ObjectId(user_id),
            "doctorId": doctor_id
        }
        print(f"MongoDB query: {query}")  # Debug log
        
        result = mongo.db.blacklist.delete_one(query)
        print(f"Delete result - deleted_count: {result.deleted_count}")  # Debug log
        
        # Check if a document was actually deleted
        if result.deleted_count > 0:
            return jsonify({
                "message": "Patient successfully removed from blacklist",
                "success": True
            }), 200
        else:
            return jsonify({
                "message": "No blacklist entry found for this patient and doctor",
                "success": False
            }), 404
            
    except Exception as e:
        print(f"Exception occurred: {str(e)}")  # Debug log
        return jsonify({
            "message": f"Error removing patient from blacklist: {str(e)}",
            "success": False
        }), 500
################################################################
###############################################################""
####################GET history##########################
################################################################

@app.route('/appointments/historique/doctor/<doctor_id>', methods=['GET'])
def get_historical_appointments(doctor_id):
    try:
        # Convert the string doctor_id to ObjectId
        doctor_object_id = ObjectId(doctor_id)
        
        # Fetch historical appointments for the given doctor
        # Using doctor_object_id to ensure type matching
        historical_appointments = mongo.db.historique.find({
            "doctorId": doctor_object_id
        })
        
        # Debug: Count and print the first few documents
        appointment_count = mongo.db.historique.count_documents({"doctorId": doctor_object_id})
        print(f"Found {appointment_count} appointments for doctor {doctor_id}")
        
        # For debugging: Get a sample of what's in the collection
        sample_docs = list(mongo.db.historique.find().limit(5))
        print(f"Sample docs in historique: {sample_docs}")
        
        appointments_list = []
        
        # Loop through the historical appointments to get the data you need
        for appointment in historical_appointments:
            print(f"Processing appointment: {appointment['_id']}")
            
            # Get the user details from the users collection
            user_id = appointment.get('userId')
            user_details = None
            
            if user_id:
                user = mongo.db.users.find_one({"_id": user_id})
                if user:
                    user_details = {
                        "gender": user.get('gender'),
                        "phone": user.get('phone'),
                        "address": user.get('address'),
                        "email": user.get('email'),
                        "firstName": user.get('firstName'),
                        "lastName": user.get('lastName'),
                        "birthDate": user.get('birthDate'),
                        "chifaNumber": user.get('chifaNumber')
                    }
            
            # Prepare the historical appointment data with file information and user details
            appointment_data = {
                "appointmentDate": appointment.get("appointmentDate"),
                "appointmentTime": appointment.get("appointmentTime"),
                "userId": appointment.get("userId"),
                "patientName": appointment.get("patientName", ""),  # Default to empty if missing
                "status": appointment.get("status"),
                "appointmentId": str(appointment['_id']),
                "notes": appointment.get('notes', ''),
                "reason": appointment.get('reason', ''),
                "filePaths": appointment.get('filePaths', []),
                "hasFiles": bool(appointment.get('filePaths', [])),
                "userDetails": user_details,
                # Add other fields that might be useful
                "completedAt": appointment.get("completedAt"),
                "rejected_at": appointment.get("rejected_at"),
                "action": appointment.get("action")
            }
            appointments_list.append(appointment_data)
        
        return jsonify({"appointments": appointments_list}), 200
    
    except Exception as e:
        print(f"Error in get_historical_appointments: {str(e)}")
        return jsonify({"message": str(e)}), 500
  

@app.route('/appointments/blacklist/<appointment_id>', methods=['DELETE'])
def remove_from_blacklist_list(appointment_id):
    try:
        doctor_id = request.args.get('doctorId')
        
        if not doctor_id:
            return jsonify({"message": "Doctor ID is required"}), 400

        query = {
            "userId": ObjectId(appointment_id),
            "doctorId": doctor_id
        }

        result = mongo.db.blacklist.delete_one(query)
        if result.deleted_count == 1:
            return jsonify({"message": "Patient removed from banned list"}), 200
        else:
            return jsonify({"message": "No matching record found"}), 404

    except Exception as e:
        return jsonify({"message": str(e)}), 500
from bson import ObjectId
@app.route('/appointments/banned/<appointment_id>', methods=['DELETE'])
def remove_from_banned_list(appointment_id):
    try:
        # Try to get doctorId from multiple sources
        doctor_id = None
        
        # Method 1: From query parameters
        doctor_id = request.args.get('doctorId')
        
        # Method 2: From request body (if query param not found)
        if not doctor_id:
            try:
                # Safely try to parse JSON, handle cases where there's no JSON body
                data = request.get_json(silent=True) or {}
                doctor_id = data.get('doctorId')
            except Exception as json_error:
                print(f"JSON parsing error (ignoring): {json_error}")
                # Continue without JSON data - we'll rely on query params
                pass
        
        print(f"Received request:")
        print(f"- URL parameter (appointment_id/userId): {appointment_id}")
        print(f"- Doctor ID: {doctor_id}")
        print(f"- Request method: {request.method}")
        print(f"- Request args: {dict(request.args)}")
        print(f"- Content-Type: {request.headers.get('Content-Type', 'Not set')}")
        
        if not doctor_id:
            return jsonify({
                "message": "Doctor ID is required",
                "debug": {
                    "query_params": dict(request.args),
                    "content_type": request.headers.get('Content-Type', 'Not set')
                }
            }), 400
        
        # Validate appointment_id format
        if not appointment_id or len(appointment_id) != 24:
            return jsonify({"message": "Invalid appointment ID format"}), 400
        
        # Build the correct query based on your document structure
        query = {
            "userId": ObjectId(appointment_id),  # Convert to ObjectId
            "doctorId": doctor_id                # Keep as string
        }
        
        print(f"Executing delete query: {query}")
        
        # Execute the delete
        result = mongo.db.bannedlist.delete_one(query)
        print(f"Delete result: deleted_count = {result.deleted_count}")
        
        if result.deleted_count == 1:
            return jsonify({
                "message": "Patient removed from banned list successfully",
                "deleted_count": result.deleted_count
            }), 200
        else:
            # Debug: Check what records exist for this userId
            user_records = list(mongo.db.bannedlist.find({"userId": ObjectId(appointment_id)}))
            
            debug_info = {
                "message": "No matching record found",
                "searched_query": {
                    "userId": appointment_id,
                    "doctorId": doctor_id
                },
                "records_for_this_user": len(user_records)
            }
            
            if user_records:
                debug_info["existing_records"] = [{
                    "doctorId": record.get("doctorId"),
                    "banCount": record.get("banCount"),
                    "dateBanned": str(record.get("dateBanned"))
                } for record in user_records]
            
            return jsonify(debug_info), 404
            
    except Exception as e:
        print(f"Error in remove_from_banned_list: {str(e)}")
        import traceback
        traceback.print_exc()
        
        return jsonify({
            "message": "Internal server error",
            "error": str(e),
            "debug": {
                "appointment_id": appointment_id,
                "doctor_id": doctor_id if 'doctor_id' in locals() else None
            }
        }), 500
################################################################
###############################################################
####################get schedule ##########################
################################################################
@app.route('/api/schedule/<doctor_id>', methods=['GET'])
def get_schedule(doctor_id):
    try:
        doctor_id = ObjectId(doctor_id)
    except:
        return jsonify({'message': 'Invalid doctor ID'}), 400

    schedule_cursor = mongo.db.schedule.find({'doctor_id': doctor_id})
    schedule_list = list(schedule_cursor)
    if not schedule_list:
        return jsonify({'message': 'No schedule found'}), 404

    # Transform schedule list into a list of dicts without ObjectId
    schedule_response = []
    for item in schedule_list:
        schedule_response.append({
            'day': item.get('day'),
            'start_time': item.get('start_time'),
            'end_time': item.get('end_time'),
        })

    # Also get session settings from a separate collection or embedded document if needed
    # For now, just return schedule
    return jsonify({
        'schedule': schedule_response,
        # 'sessionPrice': ..., 'sessionDuration': ...  # add if you store session settings
    }), 200

################################################################
#################################################################
###################edit schedule###############################
################################################################

@app.route("/api/schedule", methods=["POST"])
def save_schedule():
    schedule_data = request.json
    doctor_id = schedule_data.get("doctorId")
    schedule = schedule_data.get("schedule")  # Expect an array of day schedules

    if not doctor_id:
        return jsonify({"error": "Doctor ID is missing"}), 400
    if not schedule or not isinstance(schedule, list):
        return jsonify({"error": "Schedule data is missing or invalid"}), 400

    try:
        doctor_obj_id = ObjectId(doctor_id)
    except:
        return jsonify({"error": "Invalid doctor ID"}), 400

    # Remove existing schedule for this doctor
    mongo.db.schedule.delete_many({"doctor_id": doctor_obj_id})

    # Prepare documents for insertion
    documents = []
    for day_item in schedule:
        if day_item.get("day") and day_item.get("start_time") and day_item.get("end_time"):
            documents.append({
                "doctor_id": doctor_obj_id,
                "day": day_item["day"].lower(),
                "start_time": day_item["start_time"],
                "end_time": day_item["end_time"],
            })

    if documents:
        mongo.db.schedule.insert_many(documents)
        return jsonify({"message": "Schedule updated successfully"}), 200
    else:
        return jsonify({"error": "No valid schedule data to save"}), 400
################################################################
###############################################################""
####################edit session ##########################
################################################################
@app.route("/api/session", methods=["POST"])
def save_session():
    # Get the session data from the request body
    session_data = request.json
    doctor_id = session_data.get("doctorId")
    session_price = session_data.get("sessionPrice")
    session_duration = session_data.get("sessionDuration")

    if not doctor_id:
        return jsonify({"error": "Doctor ID is missing"}), 400

    # Convert doctor_id to ObjectId
    doctor_object_id = ObjectId(doctor_id)

    # Check if session data already exists for the doctor
    existing_session = mongo.db.session.find_one({"doctor_id": doctor_object_id})

    if existing_session:
        # Update existing session data
        mongo.db.session.update_one(
            {"doctor_id": doctor_object_id},
            {"$set": {
                "session_price": session_price,
                "session_duration": session_duration
            }}
        )
        message = "Session updated successfully"
    else:
        # Insert new session data
        mongo.db.session.insert_one({
            "doctor_id": doctor_object_id,
            "session_price": session_price,
            "session_duration": session_duration
        })
        message = "Session saved successfully"

    # Update consultationFee in users collection
    mongo.db.users.update_one(
        {"_id": doctor_object_id},
        {"$set": {"consultationFee": session_price}}
    )

    return jsonify({"message": message}), 200
################################################################
###############################################################
####################get session ##########################
################################################################
    
@app.route("/api/session", methods=["GET"])
def get_session():
    doctor_id = request.args.get("doctorId")

    if not doctor_id:
        return jsonify({"error": "Doctor ID is missing"}), 400

    session_data = mongo.db.session.find_one({"doctor_id": ObjectId(doctor_id)})

    if session_data:
        return jsonify({
            "sessionPrice": session_data.get("session_price"),
            "sessionDuration": session_data.get("session_duration")
        }), 200
    else:
        return jsonify({"message": "No session data found"}), 404
    ################################################################
###############################################################""
####################get user historique ##########################
################################################################
# Fetch appointments for a specific user (from 'historique' collection)
@app.route('/appointments/historique/user/<user_id>', methods=['GET'])
def get_historical_appointments_for_user(user_id):
    try:
        # Log the userId to verify it's correct
        print(f"Fetching appointments for userId: {user_id}")
        
        # Find appointments for the user based on userId
        appointments = mongo.db.historique.find({"userId": user_id})
        appointments_list = []

        # Check if there are any appointments
        print(f"Number of appointments found: {appointments.count()}")

        for appointment in appointments:
            appointment_data = {
                "appointmentDate": appointment["appointmentDate"],
                "appointmentTime": appointment["appointmentTime"],
                "patientName": appointment["patientName"],
                "status": appointment["status"],
                "_id": str(appointment["_id"]),  # Convert ObjectId to string
            }
            appointments_list.append(appointment_data)

        # Return the appointments list as JSON
        return jsonify({"appointments": appointments_list}), 200

    except Exception as e:
        print(f"Error: {e}")  # Print any error that occurs
        return jsonify({"message": f"Error occurred: {str(e)}"}), 500


    ################################################################
###############################################################""
####################available ##########################
################################################################
@app.route('/doctors/<doctor_id>/schedule', methods=['GET'])
def get_doctor_schedule(doctor_id):
    """
    Get a doctor's schedule with proper time slot filtering
    - Excludes booked appointments
    - Excludes past time slots for current day
    - Gets session duration from session collection
    """
    try:
        doctor_object_id = ObjectId(doctor_id)
        
        # Get current time
        now = datetime.now()
        today_date = now.strftime("%Y-%m-%d")
        current_time = now.strftime("%H:%M")

        # 🔹 Get doctor's session info
        session = mongo.db.session.find_one({"doctor_id": doctor_object_id})
        if not session or "session_duration" not in session:
            return jsonify({"error": "Session duration not found for doctor"}), 400
        
        # Ensure session_duration is an integer
        try:
            interval_minutes = int(session["session_duration"])
        except ValueError:
            return jsonify({"error": "Invalid session_duration format"}), 400

        # 🔹 Get schedule
        schedules = list(mongo.db.schedule.find({"doctor_id": doctor_object_id}))
        if not schedules:
            return jsonify({"message": "No schedule found"}), 404

        # 🔹 Get booked appointments (next 30 days)
        thirty_days_later = (now + timedelta(days=30)).strftime("%Y-%m-%d")
        appointments = list(mongo.db.appointments.find({
            "doctorId": str(doctor_object_id),
            "appointmentDate": {
                "$gte": today_date,
                "$lte": thirty_days_later
            }
        }))

        # 🔹 Build booked slots dictionary
        booked_slots = {}
        for appt in appointments:
            date = appt["appointmentDate"]
            time = appt["appointmentTime"]
            if date not in booked_slots:
                booked_slots[date] = []
            booked_slots[date].append(time)

        # 🔹 Process each schedule day
        for schedule in schedules:
            schedule["_id"] = str(schedule["_id"])
            schedule["doctor_id"] = str(schedule["doctor_id"])

            day_name = schedule["day"].lower()
            matching_dates = get_dates_for_day_of_week(day_name, 30)

            all_slots = generate_time_slots(
                schedule["start_time"],
                schedule["end_time"],
                interval_minutes=interval_minutes
            )

            available_slots_by_date = {}
            for date_str in matching_dates:
                if date_str == today_date:
                    available = [
                        slot for slot in all_slots
                        if slot >= current_time and 
                           (date_str not in booked_slots or slot not in booked_slots[date_str])
                    ]
                else:
                    available = [
                        slot for slot in all_slots
                        if date_str not in booked_slots or slot not in booked_slots[date_str]
                    ]

                if available:
                    available_slots_by_date[date_str] = available

            schedule["available_slots_by_date"] = available_slots_by_date

        return jsonify(schedules)

    except Exception as e:
        print(f"Error: {str(e)}")
        return jsonify({
            "error": "Failed to fetch schedule",
            "details": str(e)
        }), 500


def get_dates_for_day_of_week(day_name, days_ahead=30):
    """
    Get all dates for a specific day of the week within the next N days
    
    Parameters:
    - day_name: Name of the day (e.g., "monday")
    - days_ahead: Number of days ahead to check (default 30)
    
    Returns:
    - List of date strings in format "YYYY-MM-DD"
    """
    days_of_week = {
        "monday": 0,
        "tuesday": 1,
        "wednesday": 2,
        "thursday": 3,
        "friday": 4,
        "saturday": 5,
        "sunday": 6
    }
    
    # Handle potential case variations in day name
    day_name = day_name.lower()
    if day_name not in days_of_week:
        return []
    
    target_weekday = days_of_week[day_name]
    today = datetime.now().replace(hour=0, minute=0, second=0, microsecond=0)
    
    result_dates = []
    for i in range(days_ahead):
        current_date = today + timedelta(days=i)
        if current_date.weekday() == target_weekday:
            result_dates.append(current_date.strftime("%Y-%m-%d"))
    
    return result_dates


def generate_time_slots(start_time, end_time, interval_minutes=30):
    """
    Generate time slots between start_time and end_time
    with the specified interval
    
    Parameters:
    - start_time: Start time in format "HH:MM"
    - end_time: End time in format "HH:MM"
    - interval_minutes: Interval in minutes (default 30)
    
    Returns:
    - List of time slots in format "HH:MM"
    """
    slots = []
    
    # Convert start and end times to minutes
    start_hour, start_minute = map(int, start_time.split(':'))
    end_hour, end_minute = map(int, end_time.split(':'))
    
    start_minutes = start_hour * 60 + start_minute
    end_minutes = end_hour * 60 + end_minute
    
    # Generate slots
    current_minutes = start_minutes
    while current_minutes < end_minutes:
        hour = current_minutes // 60
        minute = current_minutes % 60
        
        time_slot = f"{hour:02d}:{minute:02d}"
        slots.append(time_slot)
        
        current_minutes += interval_minutes
    
    return slots
#################################################################
#################################################################
############################doctor profile####################################
##################################################################
@app.route('/doctor/profile/<string:doctor_id>', methods=['GET'])
def get_doctor_profile(doctor_id):
    try:
        doctor = mongo.db.users.find_one({"_id": ObjectId(doctor_id)})
        if not doctor:
            return jsonify({"success": False, "message": "Doctor not found"}), 404
        
        # Include complete address with state in the response
        doctor_data = {
            "_id": str(doctor["_id"]),
            "firstName": doctor.get("firstName", ""),
            "lastName": doctor.get("lastName", ""),
            "email": doctor.get("email", ""),
            "phone": doctor.get("phone", ""),
            "birthDate": doctor.get("birthDate", ""),
            "gender": doctor.get("gender", ""),
            "chifaNumber": doctor.get("chifaNumber", ""),
            "specialization": doctor.get("specialization", ""),
            "consultationFee": doctor.get("consultationFee", ""),
            "role": doctor.get("role", ""),
            "address": {
                "street": doctor.get("address", {}).get("street", ""),
                "city": doctor.get("address", {}).get("city", ""),
                "state": doctor.get("address", {}).get("state", ""),  # Added state field
                "postalCode": doctor.get("address", {}).get("postalCode", ""),
                "country": doctor.get("address", {}).get("country", "")
            }
        }
        return jsonify({"success": True, "user": doctor_data}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500

@app.route('/doctor/profile/<string:doctor_id>', methods=['PUT'])
def update_doctor_profile(doctor_id):
    try:
        update_data = request.get_json()
        
        # Validate required fields
        required_fields = ['firstName', 'lastName', 'email', 'phone', 'gender']
        for field in required_fields:
            if field not in update_data:
                return jsonify({"success": False, "message": f"Missing required field: {field}"}), 400
        
        # Update only allowed fields including complete address
        allowed_fields = [
            'firstName', 'lastName', 'email', 'phone', 'birthDate', 'gender',
            'chifaNumber', 'specialization', 'consultationFee', 'address'
        ]
        filtered_data = {k: v for k, v in update_data.items() if k in allowed_fields}
        
        result = mongo.db.users.update_one(
            {"_id": ObjectId(doctor_id)},
            {"$set": filtered_data}
        )

        if result.modified_count == 0:
            return jsonify({"success": False, "message": "No changes detected"}), 200

        # Fetch updated data
        updated_user = mongo.db.users.find_one({"_id": ObjectId(doctor_id)})
        updated_user["_id"] = str(updated_user["_id"])
        return jsonify({"success": True, "user": updated_user}), 200
    except Exception as e:
        return jsonify({"success": False, "message": str(e)}), 500
    

#################################################################    



    
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)

