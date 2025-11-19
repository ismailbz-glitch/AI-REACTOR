import asyncio
import random
from datetime import datetime
from typing import Dict, List, Any, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# --- Configuration & Safety Limits ---
SAFETY_LIMITS = {
    "Temp": {"min": 10, "max": 45},
    "pH": {"min": 6.0, "max": 8.0},
    "DO": {"min": 0, "max": 100},
    "Agit": {"min": 0, "max": 1000},
    "Air": {"min": 0, "max": 5},
    "Feed1": {"min": 0, "max": 100},
}

# --- Bioreactor Simulator ---
class BioreactorSimulator:
    def __init__(self):
        self.state = {
            "PV": {
                "Temp": 37.0,
                "pH": 7.0,
                "DO": 30.0,
                "Agit": 300.0,
                "Air": 1.0,
                "Feed1": 0.0,
            },
            "SP": {
                "Temp": 37.0,
                "pH": 7.0,
                "DO": 30.0,
                "Agit": 300.0,
                "Air": 1.0,
                "Feed1": 0.0,
            },
        }
        self.logs = []
        self.control_loops = {
            "Temp_PID": {"enabled": True, "mode": "Auto"},
            "pH_PID": {"enabled": True, "mode": "Auto"},
        }
        self.log("Simulator started.")

    def log(self, message: str):
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        self.logs.append(f"[{timestamp}] {message}")

    async def step(self):
        """Simulates one time step of the bioreactor dynamics."""
        while True:
            for param, sp_value in self.state["SP"].items():
                pv_value = self.state["PV"][param]

                # Simple first-order dynamics approximation
                # PV moves towards SP at a rate proportional to the difference
                # with some added noise.
                rate = (sp_value - pv_value) * 0.1
                noise = random.uniform(-0.05, 0.05) * (SAFETY_LIMITS[param]['max'] - SAFETY_LIMITS[param]['min'])

                # pH is more stable
                if param == "pH":
                    rate = (sp_value - pv_value) * 0.02
                    noise = random.uniform(-0.01, 0.01)

                self.state["PV"][param] += rate + noise
                # Clip to physical limits (e.g., can't go below 0)
                self.state["PV"][param] = max(0, self.state["PV"][param])

            await asyncio.sleep(1) # Update every second

    def get_status(self):
        return {
            "state": self.state,
            "control_loops": self.control_loops,
            "logs": self.logs[-20:] # Return last 20 logs
        }

    def read_parameters(self, parameters: List[str]) -> Dict[str, float]:
        readings = {}
        for param in parameters:
            if param in self.state["PV"]:
                readings[param] = self.state["PV"][param]
            else:
                raise HTTPException(status_code=404, detail=f"Parameter '{param}' not found.")
        self.log(f"Read parameters: {readings}")
        return readings

    def write_parameters(self, values: Dict[str, float]) -> Dict[str, str]:
        results = {}
        for param, value in values.items():
            if param in self.state["SP"]:
                limits = SAFETY_LIMITS[param]
                clipped_value = max(limits["min"], min(limits["max"], value))

                if clipped_value != value:
                    status = f"Warning: Value {value} for {param} clipped to {clipped_value} due to safety limits."
                else:
                    status = f"Success: {param} setpoint set to {clipped_value}."

                self.state["SP"][param] = clipped_value
                results[param] = status
                self.log(f"Wrote parameter: {param} SP -> {clipped_value}. {status}")
            else:
                results[param] = f"Error: Parameter '{param}' not found."
                self.log(f"Write failed for unknown parameter: {param}")
        return results

# --- FastAPI App ---
app = FastAPI(
    title="Bioreactor Control Agent API",
    description="An API to control a simulated bioreactor, inspired by TJX Bioengineering demos.",
    version="1.0.0"
)

# --- CORS Middleware ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)


simulator = BioreactorSimulator()

# --- Pydantic Models ---
class ReadRequest(BaseModel):
    parameters: List[str]

class WriteRequest(BaseModel):
    values: Dict[str, float]

class PlanStep(BaseModel):
    type: str
    parameters: Optional[List[str]] = None
    values: Optional[Dict[str, float]] = None
    seconds: Optional[int] = None

class ExecutionPlan(BaseModel):
    steps: List[PlanStep]
    allow_on_success: bool
    note: str

# --- API Endpoints ---
@app.on_event("startup")
async def startup_event():
    """Start the simulator background task."""
    asyncio.create_task(simulator.step())

@app.get("/status")
async def get_status():
    """Get the full status of the bioreactor, including PVs, SPs, and logs."""
    return simulator.get_status()

@app.post("/read_multi_real")
async def read_multi_real(request: ReadRequest):
    """Read current values of multiple process variables."""
    try:
        return simulator.read_parameters(request.parameters)
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/write_multi_real")
async def write_multi_real(request: WriteRequest):
    """Write new setpoints for multiple parameters."""
    try:
        return simulator.write_parameters(request.values)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/llm/plan")
async def generate_llm_plan(prompt: Dict[str, Any]):
    """
    Simulates an LLM generating an execution plan.
    In a real system, this would call a language model.
    """
    simulator.log("LLM plan generation requested.")
    # This is a mock response, mimicking what a real LLM would generate.
    mock_plan = {
        "steps": [
            {"type": "write", "values": {"Agit": 400}},
            {"type": "wait", "seconds": 5},
            {"type": "read", "parameters": ["DO", "Temp"]},
            {"type": "write", "values": {"Air": 1.5, "Agit": 500}},
            {"type": "wait", "seconds": 10},
            {"type": "read", "parameters": ["DO"]}
        ],
        "allow_on_success": True,
        "note": "This is a mock plan to gradually increase agitation and aeration to observe the effect on Dissolved Oxygen."
    }
    return mock_plan

@app.post("/execute_plan")
async def execute_plan(plan: ExecutionPlan):
    """Execute a structured plan of operations."""
    simulator.log(f"Starting execution of plan: {plan.note}")
    results = []
    for i, step in enumerate(plan.steps):
        step_result = {"step": i + 1, "type": step.type}
        try:
            if step.type == "read":
                if not step.parameters:
                    raise ValueError("Read step requires 'parameters'.")
                readings = simulator.read_parameters(step.parameters)
                step_result["status"] = "Success"
                step_result["details"] = readings
            elif step.type == "write":
                if not step.values:
                    raise ValueError("Write step requires 'values'.")
                write_status = simulator.write_parameters(step.values)
                step_result["status"] = "Success"
                step_result["details"] = write_status
            elif step.type == "wait":
                if step.seconds is None:
                    raise ValueError("Wait step requires 'seconds'.")
                simulator.log(f"Waiting for {step.seconds} seconds.")
                await asyncio.sleep(step.seconds)
                step_result["status"] = "Success"
                step_result["details"] = f"Waited for {step.seconds} seconds."
            else:
                raise ValueError(f"Unknown step type: {step.type}")
        except Exception as e:
            error_message = f"Error on step {i+1} ('{step.type}'): {e}"
            simulator.log(error_message)
            step_result["status"] = "Error"
            step_result["details"] = error_message
            results.append(step_result)
            return {"status": "Plan failed", "results": results}

        results.append(step_result)

    simulator.log("Plan execution completed successfully.")
    return {"status": "Plan executed successfully", "results": results}

@app.get("/control_loops")
async def get_control_loops():
    """Get the status of all control loops."""
    return simulator.control_loops

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
