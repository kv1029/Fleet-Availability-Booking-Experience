
import { useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

function App() {

    const [car, setCar] = useState({
        name: "",
        brand: "",
        year: "",
        registration: "",
        type: "",
        fuel: "",
        transmission: "",
        seats: "",
        price: "",
        location: "",
        description: "",
        availability: "Available"
    });

    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");

    // Handle input changes
    function handleChange(e) {
        const { name, value } = e.target;

        setCar({
            ...car,
            [name]: value
        });
    }

    // Handle image upload
    function handleImage(e) {
        const file = e.target.files[0];

        if (file) {
            if (!file.type.startsWith("image/")) {
                alert("Please select a valid image.");
                return;
            }

            setImage(file);
            setPreview(URL.createObjectURL(file));
        }
    }

    // Add car function
    function handleSubmit(e) {
        e.preventDefault();

        if (!image) {
            alert("Please upload a car image.");
            return;
        }

        let cars = JSON.parse(localStorage.getItem("cars")) || [];

        const exists = cars.some(c =>
            c.registration.toUpperCase() ===
            car.registration.trim().toUpperCase()
        );

        if (exists) {
            alert("Registration number already exists!");
            return;
        }

        const reader = new FileReader();

        reader.onload = function () {

            const newCar = {
                id: Date.now(),
                ...car,
                registration: car.registration.trim().toUpperCase(),
                image: reader.result
            };

            cars.push(newCar);

            localStorage.setItem("cars", JSON.stringify(cars));

            alert("Car Added Successfully!");

            setCar({
                name: "",
                brand: "",
                year: "",
                registration: "",
                type: "",
                fuel: "",
                transmission: "",
                seats: "",
                price: "",
                location: "",
                description: "",
                availability: "Available"
            });

            setImage(null);
            setPreview("");
            e.target.reset();
        };

        reader.readAsDataURL(image);
    }

    return (

        <div className="main-page">

            <nav className="navbar navbar-dark">
                <div className="container">
                    <span className="navbar-brand">
                        CAR RENTAL ADMIN
                    </span>
                    <span className="text-white">
                        Retailer Panel
                    </span>
                </div>
            </nav>

            <div className="container my-5">

                <div className="form-container">

                    <h2>Add New Car</h2>

                    <p className="text-muted">
                        Enter your vehicle details below.
                    </p>

                    <hr />

                    <form onSubmit={handleSubmit}>

                        <div className="row">

                            <div className="col-md-6 mb-3">
                                <label>Car Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    className="form-control"
                                    placeholder="e.g. Creta"
                                    value={car.name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Car Brand</label>
                                <input
                                    type="text"
                                    name="brand"
                                    className="form-control"
                                    placeholder="e.g. Hyundai"
                                    value={car.brand}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Model Year</label>
                                <input
                                    type="number"
                                    name="year"
                                    className="form-control"
                                    min="1990"
                                    max={new Date().getFullYear() + 1}
                                    value={car.year}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Registration Number</label>
                                <input
                                    type="text"
                                    name="registration"
                                    className="form-control"
                                    placeholder="UP80AB1234"
                                    value={car.registration}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Car Type</label>
                                <select
                                    name="type"
                                    className="form-select"
                                    value={car.type}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Type</option>
                                    <option>SUV</option>
                                    <option>Sedan</option>
                                    <option>Hatchback</option>
                                    <option>Luxury</option>
                                    <option>MPV</option>
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Fuel Type</label>
                                <select
                                    name="fuel"
                                    className="form-select"
                                    value={car.fuel}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Fuel</option>
                                    <option>Petrol</option>
                                    <option>Diesel</option>
                                    <option>Electric</option>
                                    <option>CNG</option>
                                    <option>Hybrid</option>
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Transmission</label>
                                <select
                                    name="transmission"
                                    className="form-select"
                                    value={car.transmission}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Transmission</option>
                                    <option>Manual</option>
                                    <option>Automatic</option>
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Seating Capacity</label>
                                <select
                                    name="seats"
                                    className="form-select"
                                    value={car.seats}
                                    onChange={handleChange}
                                    required
                                >
                                    <option value="">Select Seats</option>
                                    <option>2 Seater</option>
                                    <option>4 Seater</option>
                                    <option>5 Seater</option>
                                    <option>6 Seater</option>
                                    <option>7 Seater</option>
                                    <option>8 Seater</option>
                                </select>
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Price Per Day (₹)</label>
                                <input
                                    type="number"
                                    name="price"
                                    className="form-control"
                                    min="1"
                                    placeholder="2500"
                                    value={car.price}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-6 mb-3">
                                <label>Location</label>
                                <input
                                    type="text"
                                    name="location"
                                    className="form-control"
                                    placeholder="Agra"
                                    value={car.location}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="col-md-12 mb-3">
                                <label>Description</label>
                                <textarea
                                    name="description"
                                    className="form-control"
                                    rows="3"
                                    value={car.description}
                                    onChange={handleChange}
                                    placeholder="Enter car details..."
                                />
                            </div>

                            <div className="col-md-12 mb-3">
                                <label>Upload Car Image</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    onChange={handleImage}
                                    required
                                />

                                {preview && (
                                    <img
                                        src={preview}
                                        alt="Car Preview"
                                        className="preview"
                                    />
                                )}
                            </div>

                            <div className="col-md-12 mb-4">
                                <label>Availability</label>
                                <select
                                    name="availability"
                                    className="form-select"
                                    value={car.availability}
                                    onChange={handleChange}
                                >
                                    <option>Available</option>
                                    <option>Unavailable</option>
                                </select>
                            </div>

                        </div>

                        <button type="submit" className="btn btn-primary px-5">
                            Add Car
                        </button>

                        <button
                            type="reset"
                            className="btn btn-secondary ms-2 px-4"
                            onClick={() => {
                                setImage(null);
                                setPreview("");
                                setCar({
                                    name: "",
                                    brand: "",
                                    year: "",
                                    registration: "",
                                    type: "",
                                    fuel: "",
                                    transmission: "",
                                    seats: "",
                                    price: "",
                                    location: "",
                                    description: "",
                                    availability: "Available"
                                });
                            }}
                        >
                            Reset
                        </button>

                    </form>

                </div>

            </div>

        </div>
    );
}

export default App;
