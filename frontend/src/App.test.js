import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import App from "./App";

jest.mock("./api/baseApi.js", () => {
  return {
    api: {
      post: jest.fn((url, data) => Promise.resolve({ data: { id: 1, ...data } })),
    },
  };
});

import { leadsReducer } from "./features/leads/leadsSlice";

const renderWithStore = (ui, { preloadedState, store } = {}) => {
  if (!store) {
    store = configureStore({ reducer: { leads: leadsReducer }, preloadedState });
  }
  return render(<Provider store={store}>{ui}</Provider>);
};

describe("App Component with Mocked API (using ids)", () => {
  test("renders inputs and button", () => {
    renderWithStore(<App />);
    expect(document.getElementById("name")).toBeInTheDocument();
    expect(document.getElementById("email")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /create lead/i })).toBeInTheDocument();
  });

  test("submits form successfully", async () => {
    const { api } = require("./api/baseApi.js");
    api.post.mockImplementationOnce((url, data) =>
      Promise.resolve({ data: { id: 1, ...data } })
    );

    renderWithStore(<App />);
    fireEvent.change(document.getElementById("name"), { target: { value: "John" } });
    fireEvent.change(document.getElementById("email"), { target: { value: "john@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /create lead/i }));

    await waitFor(() => {
      expect(screen.getByText(/lead created successfully/i)).toBeInTheDocument();
    });
  });


  test("shows validation errors if inputs are empty", async () => {
    renderWithStore(<App />);
    fireEvent.click(screen.getByRole("button", { name: /create lead/i }));

    expect(await screen.findByText(/name is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
  });

  test("shows error if API fails", async () => {
    const { api } = require("./api/baseApi.js");
    api.post.mockImplementationOnce(() => Promise.reject(new Error("API Error")));

    renderWithStore(<App />);
    fireEvent.change(document.getElementById("name"), { target: { value: "John" } });
    fireEvent.change(document.getElementById("email"), { target: { value: "john@example.com" } });
    fireEvent.click(screen.getByRole("button", { name: /create lead/i }));

    await waitFor(() => {
      expect(screen.getByText(/failed to create lead/i)).toBeInTheDocument();
    });
  });
});
