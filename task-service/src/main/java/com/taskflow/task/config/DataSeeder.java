package com.taskflow.task.config;

import com.taskflow.task.model.Task;
import com.taskflow.task.model.TaskPriority;
import com.taskflow.task.model.TaskStatus;
import com.taskflow.task.repository.TaskRepository;
import java.time.LocalDate;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedTasks(TaskRepository taskRepository) {
        return args -> {
            if (taskRepository.count() == 0) {
                Task t1 = new Task();
                t1.setTitle("Preparar despliegue del backend");
                t1.setDescription("Revisar variables, gateway y secretos JWT");
                t1.setStatus(TaskStatus.IN_PROGRESS);
                t1.setPriority(TaskPriority.HIGH);
                t1.setDueDate(LocalDate.now().plusDays(2));
                t1.setOwnerEmail("admin@taskflow.local");
                taskRepository.save(t1);

                Task t2 = new Task();
                t2.setTitle("Crear pruebas de Postman");
                t2.setDescription("Cubrir login, refresh, listar tareas y dashboard");
                t2.setStatus(TaskStatus.PENDING);
                t2.setPriority(TaskPriority.MEDIUM);
                t2.setDueDate(LocalDate.now().plusDays(4));
                t2.setOwnerEmail("user@taskflow.local");
                taskRepository.save(t2);

                Task t3 = new Task();
                t3.setTitle("Pulir frontend ejecutivo");
                t3.setDescription("Ajustar colores, estados vacíos y jerarquía visual");
                t3.setStatus(TaskStatus.DONE);
                t3.setPriority(TaskPriority.URGENT);
                t3.setDueDate(LocalDate.now().minusDays(1));
                t3.setOwnerEmail("admin@taskflow.local");
                taskRepository.save(t3);
            }
        };
    }
}
