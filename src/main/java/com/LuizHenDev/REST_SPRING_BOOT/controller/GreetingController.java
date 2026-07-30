package com.LuizHenDev.REST_SPRING_BOOT.controller;

import com.LuizHenDev.REST_SPRING_BOOT.model.Greeting;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.concurrent.atomic.AtomicLong;

@RestController
public class GreetingController {
    private static final AtomicLong counter = new AtomicLong();
    private static final String template="Hello, %s!";

    @RequestMapping("/greeting")
    public Greeting greeting(
            @RequestParam(value = "name", defaultValue = "Ghest")
            String name){
        return new Greeting(counter.incrementAndGet(),String.format(template, name) );
    }
}
