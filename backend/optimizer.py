
import psutil


def generate_recommendations():
    recommendations = []

    memory = psutil.virtual_memory()
    cpu = psutil.cpu_percent(interval=0.5)

    # CPU utilization analysis
    if cpu >= 85:
        recommendations.append({
            "type": "CPU",
            "severity": "high",
            "title": "High CPU utilization",
            "description": f"CPU usage is currently {cpu}%.",
            "recommendation": (
                "Identify CPU-intensive applications and "
                "review whether they are necessary."
            ),
            "action": "review_processes"
        })

    elif cpu >= 70:
        recommendations.append({
            "type": "CPU",
            "severity": "medium",
            "title": "Elevated CPU utilization",
            "description": f"CPU usage is currently {cpu}%.",
            "recommendation": (
                "Monitor background applications and "
                "identify unnecessary workloads."
            ),
            "action": "review_processes"
        })

    # Memory utilization analysis
    if memory.percent >= 90:
        recommendations.append({
            "type": "MEMORY",
            "severity": "high",
            "title": "Critical memory utilization",
            "description": (
                f"Memory usage is currently {memory.percent}%."
            ),
            "recommendation": (
                "Identify memory-heavy applications and "
                "review unnecessary open applications."
            ),
            "action": "review_memory"
        })

    elif memory.percent >= 80:
        recommendations.append({
            "type": "MEMORY",
            "severity": "medium",
            "title": "High memory utilization",
            "description": (
                f"Memory usage is currently {memory.percent}%."
            ),
            "recommendation": (
                "Review applications consuming large amounts "
                "of RAM and close only those you no longer need."
            ),
            "action": "review_memory"
        })

    # Normal utilization
    if not recommendations:
        recommendations.append({
            "type": "SYSTEM",
            "severity": "low",
            "title": "System operating normally",
            "description": (
                f"CPU: {cpu}% | Memory: {memory.percent}%"
            ),
            "recommendation": (
                "No immediate optimization is required. "
                "Continue monitoring resource usage."
            ),
            "action": "monitor"
        })

    return {
        "cpu_usage": cpu,
        "memory_usage": memory.percent,
        "recommendation_count": len(recommendations),
        "recommendations": recommendations
    }
