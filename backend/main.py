import time
import json

from optimizer import generate_recommendations
import platform
import subprocess
from database import initialize_database, save_metrics, get_historical_metrics
import time
import psutil

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Cloud Cost Optimizer API",
    description="A cloud resource monitoring and cost optimization system",
    version="1.1.0"
)

@app.on_event("startup")
def startup_event():
    initialize_database()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Store the previous network measurement
previous_network = psutil.net_io_counters()
previous_time = time.time()


@app.get("/")
def home():
    return {
        "message": "Cloud Cost Optimizer API is running!",
        "status": "success"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy"
    }


@app.get("/metrics")
def get_metrics():
    global previous_network, previous_time

    # CPU and memory measurements
    cpu_usage = psutil.cpu_percent(interval=0.5)
    memory = psutil.virtual_memory()

    # Current network counters
    current_network = psutil.net_io_counters()
    current_time = time.time()

    elapsed_time = current_time - previous_time

    if elapsed_time > 0:
        network_in = max(
            0,
            current_network.bytes_recv - previous_network.bytes_recv
        ) / elapsed_time / (1024 * 1024)

        network_out = max(
            0,
            current_network.bytes_sent - previous_network.bytes_sent
        ) / elapsed_time / (1024 * 1024)
    else:
        network_in = 0
        network_out = 0

    # Update previous measurements
    previous_network = current_network
    previous_time = current_time

    save_metrics(cpu_usage, memory.percent, network_in, network_out)

    return {
        "cpu_usage": cpu_usage,
        "memory_usage": memory.percent,
        "network_in": round(network_in, 4),
        "network_out": round(network_out, 4),
        "network_unit": "MB/s",
        "estimated_monthly_cost": 45.00
    }


@app.get("/analyze")
def analyze_resources():
    cpu_usage = psutil.cpu_percent(interval=0.5)
    memory_usage = psutil.virtual_memory().percent

    if cpu_usage > 75 or memory_usage > 80:
        status = "High Usage"
        recommendation = (
            "Resource usage is high. Consider scaling up "
            "or optimizing the application."
        )

    elif cpu_usage < 18 and memory_usage < 33:
        status = "Underutilized"
        recommendation = (
            "Resources may be oversized. Consider testing "
            "a smaller instance configuration."
        )

    else:
        status = "Normal"
        recommendation = (
            "Resource utilization is within a reasonable range."
        )

    return {
        "cpu_usage": cpu_usage,
        "memory_usage": memory_usage,
        "status": status,
        "recommendation": recommendation
    }

@app.get("/history")
def metrics_history(limit: int = 100):
    if limit < 1 or limit > 1000:
        return {
            "error": "Limit must be between 1 and 1000"
        }

    return {
        "count": len(get_historical_metrics(limit)),
        "metrics": get_historical_metrics(limit)
    }


@app.get("/processes")
def get_processes():
    process_objects = []
    logical_cpus = psutil.cpu_count() or 1

    # First measurement: initialize CPU counters
    for process in psutil.process_iter(
        ["pid", "name", "memory_info"]
    ):
        try:
            info = process.info

            # Exclude Windows idle process
            if info["pid"] == 0:
                continue

            process.cpu_percent(interval=None)
            process_objects.append(process)

        except (
            psutil.NoSuchProcess,
            psutil.AccessDenied,
            psutil.ZombieProcess
        ):
            continue

    # Allow time for CPU usage to be measured
    time.sleep(0.5)

    processes = []

    for process in process_objects:
        try:
            info = process.as_dict(
                attrs=["pid", "name", "memory_info"]
            )

            memory_info = info.get("memory_info")

            if memory_info is None:
                continue

            # Normalize CPU usage across logical CPU cores
            cpu_usage = process.cpu_percent(interval=None) / logical_cpus

            processes.append({
                "pid": info["pid"],
                "name": info["name"] or "Unknown",
                "cpu_percent": round(cpu_usage, 2),
                "memory_mb": round(
                    memory_info.rss / (1024 * 1024), 2
                )
            })

        except (
            psutil.NoSuchProcess,
            psutil.AccessDenied,
            psutil.ZombieProcess
        ):
            continue

    top_cpu = sorted(
        processes,
        key=lambda item: item["cpu_percent"],
        reverse=True
    )[:10]

    top_memory = sorted(
        processes,
        key=lambda item: item["memory_mb"],
        reverse=True
    )[:10]

    return {
        "total_processes": len(processes),
        "top_cpu_processes": top_cpu,
        "top_memory_processes": top_memory
    }

@app.get("/thermal")
def get_thermal_status():
    result = {
        "available": False,
        "device": "Windows laptop",
        "sensors": [],
        "message": "No supported temperature sensor detected."
    }

    if platform.system() != "Windows":
        result["message"] = "This thermal detection method requires Windows."
        return result

    try:
        # Query Windows ACPI thermal zones.
        # These readings are not necessarily CPU core temperatures.
        command = (
            "$ErrorActionPreference = 'Stop'; "
            "Get-CimInstance "
            "-Namespace root/wmi "
            "-ClassName MSAcpi_ThermalZoneTemperature "
            "| Select-Object InstanceName, CurrentTemperature "
            "| ConvertTo-Json -Compress"
        )

        output = subprocess.run(
            [
                "powershell",
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                command
            ],
            capture_output=True,
            text=True,
            timeout=8
        )

        if output.returncode != 0:
            result["message"] = "Windows ACPI temperature sensors are unavailable."
            return result

        if not output.stdout.strip():
            return result

        data = json.loads(output.stdout)

        if isinstance(data, dict):
            data = [data]

        for sensor in data:
            raw_temperature = sensor.get("CurrentTemperature")

            if raw_temperature is None:
                continue

            # ACPI temperature is represented in tenths of Kelvin.
            temperature = (float(raw_temperature) / 10) - 273.15

            # Reject implausible readings.
            if not -20 <= temperature <= 150:
                continue

            result["sensors"].append({
                "name": sensor.get("InstanceName", "ACPI Thermal Zone"),
                "temperature_c": round(temperature, 1),
                "sensor_type": "ACPI thermal zone"
            })

        if result["sensors"]:
            result["available"] = True
            result["message"] = (
                "ACPI thermal-zone readings detected. "
                "These are not guaranteed to represent CPU core temperature."
            )

        return result

    except subprocess.TimeoutExpired:
        result["message"] = "Temperature sensor query timed out."
        return result

    except Exception as error:
        result["message"] = f"Temperature detection failed: {str(error)}"
        return result



@app.get("/recommendations")
def get_recommendations():
    return generate_recommendations()
