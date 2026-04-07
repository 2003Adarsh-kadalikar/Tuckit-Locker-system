package com.tuckit.security;

public class TuckitUserPrincipal {
    private final String id;
    private final String name;
    private final String email;

    public TuckitUserPrincipal(String id, String name, String email) {
        this.id = id;
        this.name = name;
        this.email = email;
    }

    public String getId()    { return id; }
    public String getName()  { return name; }
    public String getEmail() { return email; }
}
